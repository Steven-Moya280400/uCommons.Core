using System.Net;
using System.Text.Json.Nodes;
using Microsoft.Extensions.DependencyInjection;
using NPoco;
using Umbraco.Cms.Infrastructure.Scoping;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.IntegrationTests.Sample;
using Xunit;

namespace uCommons.Core.IntegrationTests
{
    [Collection(UmbracoCollection.Name)]
    public class BackgroundTasksApiTests(UmbracoSite site)
    {
        private const string Tasks = UmbracoSite.Api + "tasks";
        private const string Start = Tasks + "/count/start";

        private static readonly object _long = new { items = 1000, delay = 50 };

        private static async Task<JsonNode> JsonAsync(HttpResponseMessage response)
            => JsonNode.Parse(await response.Content.ReadAsStringAsync())!;

        private async Task<Guid> StartAsync(object? input = null)
        {
            var response = await site.Admin.SendAsync("POST", Start, input);
            Assert.True(response.StatusCode == HttpStatusCode.Accepted, await response.Content.ReadAsStringAsync());
            return (Guid)(await JsonAsync(response))["id"]!;
        }

        private async Task<JsonNode> WaitAsync(Guid id, Func<JsonNode, bool> condition)
        {
            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(15));

            while (true)
            {
                var response = await site.Admin.SendAsync("GET", $"{Tasks}/runs/{id}");
                Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync() + site.ReadLog());
                var run = await JsonAsync(response);

                if (condition(run))
                    return run;

                await Task.Delay(50, timeout.Token);
            }
        }

        private Task<JsonNode> WaitForEndAsync(Guid id) => WaitAsync(id, x => (string)x["status"]! != "Running");

        private Task<HttpResponseMessage> CancelAsync(Guid id) => site.Admin.SendAsync("POST", $"{Tasks}/runs/{id}/cancel");

        private async Task ExecuteAsync(string sql, params object[] arguments)
        {
            using var scope = site.Services.GetRequiredService<IScopeProvider>().CreateScope(autoComplete: true);
            await scope.Database.ExecuteAsync(new Sql(sql, arguments));
        }

        private static async Task AssertProblemAsync(HttpResponseMessage response, HttpStatusCode status, string code)
        {
            Assert.Equal(status, response.StatusCode);
            Assert.Equal(code, (string?)(await JsonAsync(response))["operationStatus"]);
        }

        [Fact]
        public async Task Runs_to_the_end_and_remembers_the_last_run()
        {
            var id = await StartAsync();
            var run = await WaitForEndAsync(id);
            Assert.Equal("Completed", (string)run["status"]!);
            Assert.Equal(3, (int)run["processed"]!);
            Assert.Equal(3, (int)run["total"]!);
            Assert.Equal("Admin", (string)run["userName"]!);
            Assert.EndsWith("Z", (string)run["startedUtc"]!);
            Assert.EndsWith("Z", (string)run["finishedUtc"]!);

            var task = Assert.Single((await JsonAsync(await site.Admin.SendAsync("GET", Tasks))).AsArray())!;
            Assert.Equal("count", (string)task["alias"]!);
            Assert.Equal(id, (Guid)task["lastRun"]!["id"]!);
        }

        [Fact]
        public async Task Shows_progress_runs_once_at_a_time_and_can_be_cancelled()
        {
            var id = await StartAsync(_long);
            var run = await WaitAsync(id, x => (int)x["processed"]! > 0);
            Assert.Equal("Running", (string)run["status"]!);
            Assert.Equal(1000, (int)run["total"]!);

            await AssertProblemAsync(await site.Admin.SendAsync("POST", Start), HttpStatusCode.Conflict, "AlreadyRunning");

            var cancelled = await CancelAsync(id);
            Assert.Equal(HttpStatusCode.Accepted, cancelled.StatusCode);
            Assert.True((bool)(await JsonAsync(cancelled))["cancelRequested"]!);
            Assert.Equal("Cancelled", (string)(await WaitForEndAsync(id))["status"]!);

            await AssertProblemAsync(await CancelAsync(id), HttpStatusCode.Conflict, "NotRunning");
        }

        [Fact]
        public async Task Only_one_of_several_simultaneous_starts_is_accepted()
        {
            var responses = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => site.Admin.SendAsync("POST", Start, _long)));
            var accepted = Assert.Single(responses, x => x.StatusCode == HttpStatusCode.Accepted);
            Assert.Equal(7, responses.Count(x => x.StatusCode == HttpStatusCode.Conflict));

            var id = (Guid)(await JsonAsync(accepted))["id"]!;
            await CancelAsync(id);
            await WaitForEndAsync(id);
        }

        [Fact]
        public async Task A_cancellation_saved_by_another_server_stops_the_task()
        {
            var id = await StartAsync(_long);
            await ExecuteAsync($"UPDATE {SampleExtension.TasksTable} SET CancelRequested = 1 WHERE Id = @0", id);
            Assert.Equal("Cancelled", (string)(await WaitForEndAsync(id))["status"]!);
        }

        [Fact]
        public async Task A_run_that_another_server_gave_up_for_dead_stops()
        {
            var id = await StartAsync(_long);
            await ExecuteAsync($"UPDATE {SampleExtension.TasksTable} SET Status = 'Interrupted' WHERE Id = @0", id);

            var next = await StartAsync(_long);
            await Task.Delay(TimeSpan.FromSeconds(3));
            Assert.Equal("Running", (string)(await JsonAsync(await site.Admin.SendAsync("GET", $"{Tasks}/runs/{next}")))["status"]!);
            Assert.Equal("Interrupted", (string)(await WaitForEndAsync(id))["status"]!);

            await CancelAsync(next);
            await WaitForEndAsync(next);
        }

        [Fact]
        public async Task A_run_cut_short_by_a_crash_is_interrupted_and_does_not_block_the_next_one()
        {
            var id = Guid.NewGuid();
            var utcNow = DateTime.UtcNow;
            await ExecuteAsync(
                $"INSERT INTO {SampleExtension.TasksTable} (Id, TaskAlias, Status, Processed, Total, CancelRequested, StartedUtc, HeartbeatUtc, StartedByKey, ServerName) "
                + "VALUES (@0, 'count', 'Running', 4, 10, 0, @1, @2, @3, 'gone')",
                id, utcNow, utcNow.AddMinutes(-5), Guid.NewGuid());

            var run = await WaitForEndAsync(id);
            Assert.Equal("Interrupted", (string)run["status"]!);
            Assert.Equal(4, (int)run["processed"]!);
            Assert.NotNull(run["finishedUtc"]);
            await AssertProblemAsync(await CancelAsync(id), HttpStatusCode.Conflict, "NotRunning");

            Assert.Equal("Completed", (string)(await WaitForEndAsync(await StartAsync()))["status"]!);
            Assert.Equal("Interrupted", (string)(await WaitForEndAsync(id))["status"]!);
        }

        [Fact]
        public async Task A_failure_is_recorded()
        {
            var run = await WaitForEndAsync(await StartAsync(new { fail = true }));
            Assert.Equal("Failed", (string)run["status"]!);
        }

        [Fact]
        public async Task Refuses_unknown_tasks_runs_and_input()
        {
            await AssertProblemAsync(await site.Admin.SendAsync("POST", $"{Tasks}/unknown/start"), HttpStatusCode.NotFound, "NotFound");
            await AssertProblemAsync(await site.Admin.SendAsync("GET", $"{Tasks}/runs/{Guid.NewGuid()}"), HttpStatusCode.NotFound, "NotFound");
            await AssertProblemAsync(await CancelAsync(Guid.NewGuid()), HttpStatusCode.NotFound, "NotFound");
            await AssertProblemAsync(await site.Admin.SendAsync("POST", Start, new { items = 0 }), HttpStatusCode.BadRequest, "InvalidItems");
            await AssertProblemAsync(await site.Admin.SendAsync("POST", Start, new { items = "many" }), HttpStatusCode.BadRequest, "InvalidInput");
        }

        [Fact]
        public async Task Keeps_only_the_last_runs()
        {
            for (var i = 0; i < 22; i++)
                await WaitForEndAsync(await StartAsync(new { items = 1 }));

            using var scope = site.Services.GetRequiredService<IScopeProvider>().CreateScope(autoComplete: true);
            Assert.Equal(20, await scope.Database.ExecuteScalarAsync<int>(new Sql($"SELECT COUNT(*) FROM {SampleExtension.TasksTable}")));
        }

        [Fact]
        public async Task Stopping_the_site_interrupts_the_running_task()
        {
            var runner = ActivatorUtilities.CreateInstance<BackgroundTaskRunner>(site.Services);
            var service = ActivatorUtilities.CreateInstance<BackgroundTaskService>(site.Services, runner);
            var extension = site.Services.GetRequiredService<SampleExtension>();
            var started = await service.StartAsync(extension, "count", _long, Guid.Empty);

            await runner.StopAsync(CancellationToken.None);

            var run = await service.GetAsync(extension, started.Run!.Id);
            Assert.Equal(BackgroundTaskStatus.Interrupted, run!.Status);
            Assert.NotNull(run.FinishedUtc);
        }
    }
}
