using System.Net;
using System.Text.Json.Nodes;
using Microsoft.Extensions.DependencyInjection;
using NPoco;
using Umbraco.Cms.Infrastructure.Scoping;
using uCommons.Core.IntegrationTests.Sample;
using Xunit;

namespace uCommons.Core.IntegrationTests
{
    [Collection(UmbracoCollection.Name)]
    public class RulesApiTests(UmbracoSite site)
    {
        private const string Rules = UmbracoSite.Api + "rules";
        private const string Settings = UmbracoSite.Api + "settings";
        private const string Audit = UmbracoSite.Api + "audit";
        private const string Tasks = UmbracoSite.Api + "tasks";

        private SampleExtension Extension => site.Services.GetRequiredService<SampleExtension>();

        private static async Task<JsonNode> JsonAsync(HttpResponseMessage response)
            => JsonNode.Parse(await response.Content.ReadAsStringAsync())!;

        private async Task<JsonNode> CreateAsync(string title, int sortOrder = 0)
        {
            var response = await site.Admin.SendAsync("POST", Rules, new { title, sortOrder });
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            return await JsonAsync(response);
        }

        private async Task<(int Total, JsonArray Items)> HistoryAsync()
        {
            var page = await JsonAsync(await site.Admin.SendAsync("GET", Audit + "?take=100"));
            return ((int)page["total"]!, page["items"]!.AsArray());
        }

        private static async Task AssertProblemAsync(HttpResponseMessage response, HttpStatusCode status, string code, string? field = null)
        {
            Assert.Equal(status, response.StatusCode);
            var problem = await JsonAsync(response);
            Assert.Equal(code, (string?)problem["operationStatus"]);
            Assert.Equal(field, (string?)problem["field"]);
        }

        [Fact]
        public async Task Creates_reads_updates_and_deletes_a_rule()
        {
            var changes = Extension.Changes;
            var rule = await CreateAsync("  first  ");
            var url = $"{Rules}/{rule["id"]}";
            Assert.Equal("first", (string)rule["title"]!);
            Assert.Equal(1, (int)rule["version"]!);
            Assert.True((int)rule["sortOrder"]! > 0);
            Assert.Equal(rule.ToJsonString(), (await JsonAsync(await site.Admin.SendAsync("GET", url))).ToJsonString());

            rule["title"] = "second";
            var updated = await site.Admin.SendAsync("PUT", url, rule);
            Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
            Assert.Equal(2, (int)(await JsonAsync(updated))["version"]!);

            Assert.Equal(HttpStatusCode.NoContent, (await site.Admin.SendAsync("DELETE", url)).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await site.Admin.SendAsync("GET", url)).StatusCode);
            Assert.Equal(changes + 3, Extension.Changes);
        }

        [Fact]
        public async Task Lists_the_rules_in_order_and_places_new_ones_last()
        {
            var last = await CreateAsync("last", 5000);
            var first = await CreateAsync("first", 1);
            var added = await CreateAsync("added");
            Assert.Equal(5010, (int)added["sortOrder"]!);

            var ids = (await JsonAsync(await site.Admin.SendAsync("GET", Rules))).AsArray().Select(x => (string)x!["id"]!).ToList();
            Assert.True(ids.IndexOf((string)first["id"]!) < ids.IndexOf((string)last["id"]!));
            Assert.Equal((string)added["id"]!, ids[^1]);

            foreach (var rule in new[] { last, first, added })
                await site.Admin.SendAsync("DELETE", $"{Rules}/{rule["id"]}");
        }

        [Fact]
        public async Task Refuses_what_is_not_valid_and_leaves_no_trace()
        {
            var rule = await CreateAsync("valid");
            var url = $"{Rules}/{rule["id"]}";
            var changes = Extension.Changes;
            var before = (await HistoryAsync()).Total;

            await AssertProblemAsync(await site.Admin.SendAsync("POST", Rules, new { title = " " }), HttpStatusCode.BadRequest, "InvalidTitle", "title");
            await AssertProblemAsync(await site.Admin.SendAsync("PUT", url, new { title = "", version = 1 }), HttpStatusCode.BadRequest, "InvalidTitle", "title");
            await AssertProblemAsync(await site.Admin.SendAsync("PUT", $"{Rules}/{Guid.NewGuid()}", rule), HttpStatusCode.NotFound, "NotFound");
            await AssertProblemAsync(await site.Admin.SendAsync("DELETE", $"{Rules}/{Guid.NewGuid()}"), HttpStatusCode.NotFound, "NotFound");
            await AssertProblemAsync(await site.Admin.SendAsync("PUT", url, new { title = "old", version = 7 }), HttpStatusCode.Conflict, "Conflict");

            Assert.Equal(before, (await HistoryAsync()).Total);
            Assert.Equal(changes, Extension.Changes);
        }

        [Fact]
        public async Task Only_one_of_several_simultaneous_changes_is_saved()
        {
            var rule = await CreateAsync("simultaneous");
            var before = (await HistoryAsync()).Total;

            var responses = await Task.WhenAll(Enumerable.Range(0, 10).Select(x =>
                site.Admin.SendAsync("PUT", $"{Rules}/{rule["id"]}", new { title = $"change {x}", version = 1, sortOrder = 1 })));

            Assert.Single(responses, x => x.StatusCode == HttpStatusCode.OK);
            Assert.Equal(9, responses.Count(x => x.StatusCode == HttpStatusCode.Conflict));
            Assert.Equal(before + 1, (await HistoryAsync()).Total);
        }

        [Fact]
        public async Task The_history_says_who_changed_what()
        {
            var user = await site.CreateUserInSectionsAsync(SampleExtension.Section);
            var rule = await JsonAsync(await user.SendAsync("POST", Rules, new { title = "before", sortOrder = 3 }));
            var url = $"{Rules}/{rule["id"]}";
            rule["title"] = "after";
            Assert.Equal(HttpStatusCode.OK, (await site.Admin.SendAsync("PUT", url, rule)).StatusCode);
            Assert.Equal(HttpStatusCode.NoContent, (await user.SendAsync("DELETE", url)).StatusCode);

            var entries = (await HistoryAsync()).Items.Where(x => (string?)x!["entityId"] == (string?)rule["id"]).Select(x => x!).ToList();
            Assert.Equal(["Delete", "Update", "Create"], entries.Select(x => (string)x["action"]!));
            Assert.Equal(["Test user", "Admin", "Test user"], entries.Select(x => (string)x["userName"]!));
            Assert.Equal(["after", "after", "before"], entries.Select(x => (string)x["name"]!));
            Assert.All(entries, x => Assert.Equal("Samples", (string)x["module"]!));
            Assert.All(entries, x => Assert.EndsWith("Z", (string)x["changedUtc"]!));

            var change = Assert.Single(entries[1]["changes"]!.AsArray())!;
            Assert.Equal("title", (string)change["field"]!);
            Assert.Equal("before", (string)change["oldValue"]!);
            Assert.Equal("after", (string)change["newValue"]!);
            Assert.Equal(["enabled", "sortOrder", "title"], entries[2]["changes"]!.AsArray().Select(x => (string)x!["field"]!).Order());
        }

        [Fact]
        public async Task Saving_without_changes_is_not_recorded()
        {
            var rule = await CreateAsync("same");
            var before = (await HistoryAsync()).Total;
            Assert.Equal(HttpStatusCode.OK, (await site.Admin.SendAsync("PUT", $"{Rules}/{rule["id"]}", rule)).StatusCode);
            Assert.Equal(before, (await HistoryAsync()).Total);
        }

        [Fact]
        public async Task Page_sizes_out_of_range_are_corrected()
        {
            await CreateAsync("page");
            var page = await JsonAsync(await site.Admin.SendAsync("GET", Audit + "?skip=-1&take=0"));
            Assert.Single(page["items"]!.AsArray());
        }

        [Fact]
        public async Task Only_users_with_the_section_get_in()
        {
            var editor = await site.CreateUserInSectionsAsync("Umb.Section.Content");
            var member = await site.CreateUserInSectionsAsync(SampleExtension.Section);
            using var anonymous = site.Anonymous();

            foreach (var url in new[] { Rules, Audit, Settings, Tasks })
            {
                Assert.Equal(HttpStatusCode.Unauthorized, (await anonymous.GetAsync(url)).StatusCode);
                Assert.Equal(HttpStatusCode.Forbidden, (await editor.SendAsync("GET", url)).StatusCode);
                Assert.Equal(HttpStatusCode.OK, (await member.SendAsync("GET", url)).StatusCode);
            }

            Assert.Equal(HttpStatusCode.Forbidden, (await editor.SendAsync("POST", Rules, new { title = "x" })).StatusCode);
        }

        [Fact]
        public async Task Settings_are_saved_with_history_and_only_what_differs_from_the_defaults()
        {
            var settings = await JsonAsync(await site.Admin.SendAsync("GET", Settings));
            Assert.Equal(0, (int)settings["version"]!);
            Assert.Equal(10, (int)settings["values"]!["limit"]!);
            var before = (await HistoryAsync()).Total;
            var changes = Extension.Changes;

            settings["values"]!["limit"] = 0;
            await AssertProblemAsync(await site.Admin.SendAsync("PUT", Settings, settings), HttpStatusCode.BadRequest, "InvalidLimit", "limit");

            settings["values"]!["limit"] = 25;
            settings["values"]!["tags"] = new JsonArray(" a ", "");
            var saved = await JsonAsync(await site.Admin.SendAsync("PUT", Settings, settings));
            Assert.Equal(1, (int)saved["version"]!);
            Assert.Equal("""{"enabled":true,"limit":25,"tags":["a"]}""", saved["values"]!.ToJsonString());
            Assert.Equal(saved.ToJsonString(), (await JsonAsync(await site.Admin.SendAsync("GET", Settings))).ToJsonString());

            await AssertProblemAsync(await site.Admin.SendAsync("PUT", Settings, settings), HttpStatusCode.Conflict, "Conflict");

            using (var scope = site.Services.GetRequiredService<IScopeProvider>().CreateScope(autoComplete: true))
                Assert.Equal("""{"Limit":25,"Tags":["a"]}""", await scope.Database.ExecuteScalarAsync<string>(new Sql($"SELECT Json FROM {SampleSettingsDefinition.TABLENAME}")));

            var (total, items) = await HistoryAsync();
            Assert.Equal(before + 1, total);
            var entry = items.Select(x => x!).First(x => (string)x["module"]! == "General");
            Assert.Equal("Update", (string)entry["action"]!);
            Assert.Null(entry["entityId"]);
            Assert.Equal(["limit", "tags"], entry["changes"]!.AsArray().Select(x => (string)x!["field"]!).Order());
            Assert.Equal(changes + 1, Extension.Changes);
        }

        [Fact]
        public async Task A_controller_without_a_section_is_closed_to_everybody()
            => Assert.Equal(HttpStatusCode.Forbidden, (await site.Admin.SendAsync("GET", UmbracoSite.Api + "no-section")).StatusCode);
    }
}
