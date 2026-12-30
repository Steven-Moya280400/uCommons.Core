using System.Text.Json;
using NPoco;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Infrastructure.Scoping;
using uCommons.Core.Extensions;
using uCommons.Core.Rules;

namespace uCommons.Core.BackgroundTasks
{
    public interface IBackgroundTaskService
    {
        Task<IReadOnlyCollection<BackgroundTaskOverview>> GetAllAsync(ExtensionDefinition extension);

        Task<BackgroundTaskRun?> GetAsync(ExtensionDefinition extension, Guid runId);

        Task<BackgroundTaskResult> StartAsync(ExtensionDefinition extension, string alias, object? input, Guid userKey);

        Task<BackgroundTaskResult> CancelAsync(ExtensionDefinition extension, Guid runId);
    }

    internal sealed class BackgroundTaskService : IBackgroundTaskService
    {
        private const int RunsToKeep = 20;

        private readonly IEnumerable<IBackgroundTask> _tasks;
        private readonly IScopeProvider _scopeProvider;
        private readonly IUserService _userService;
        private readonly BackgroundTaskRunner _runner;
        private readonly TimeProvider _timeProvider;

        public BackgroundTaskService(
            IEnumerable<IBackgroundTask> tasks,
            IScopeProvider scopeProvider,
            IUserService userService,
            BackgroundTaskRunner runner,
            TimeProvider timeProvider)
        {
            _tasks = tasks;
            _scopeProvider = scopeProvider;
            _userService = userService;
            _runner = runner;
            _timeProvider = timeProvider;
        }

        public async Task<IReadOnlyCollection<BackgroundTaskOverview>> GetAllAsync(ExtensionDefinition extension)
        {
            using var scope = _scopeProvider.CreateScope(autoComplete: true);
            var overviews = new List<BackgroundTaskOverview>();

            foreach (var task in _tasks.Where(x => x.Extension.Alias == extension.Alias))
            {
                var rows = await scope.Database.SkipTakeAsync<BackgroundTaskModel>(0, 1, RunsOf(extension, task.Alias));
                overviews.Add(new BackgroundTaskOverview(task.Alias, rows.Count == 0 ? null : await ToRunAsync(rows[0])));
            }

            return overviews;
        }

        public async Task<BackgroundTaskRun?> GetAsync(ExtensionDefinition extension, Guid runId)
        {
            using var scope = _scopeProvider.CreateScope(autoComplete: true);
            return await FetchAsync(scope.Database, extension, runId) is { } row ? await ToRunAsync(row) : null;
        }

        public async Task<BackgroundTaskResult> StartAsync(ExtensionDefinition extension, string alias, object? input, Guid userKey)
        {
            if (_tasks.FirstOrDefault(x => x.Extension.Alias == extension.Alias && x.Alias == alias) is not { } task)
                return BackgroundTaskErrors.NotFound;

            var taskInput = BackgroundTaskInput.From(input);

            if (Validate(task, taskInput) is { } error)
                return error;

            var utcNow = UtcNow;
            var row = new BackgroundTaskModel
            {
                Id = Guid.NewGuid(),
                TaskAlias = alias,
                Status = nameof(BackgroundTaskStatus.Running),
                InputJson = taskInput.Json,
                StartedUtc = utcNow,
                HeartbeatUtc = utcNow,
                StartedByKey = userKey,
                ServerName = Environment.MachineName,
            };

            using (var scope = _scopeProvider.CreateScope())
            {
                scope.EagerWriteLock(extension.LockId);
                var previous = await scope.Database.FetchAsync<BackgroundTaskModel>(RunsOf(extension, alias));

                if (previous.Any(x => GetStatus(x, utcNow) == BackgroundTaskStatus.Running))
                    return BackgroundTaskErrors.AlreadyRunning;

                await scope.Database.ExecuteAsync(new Sql(
                    $"UPDATE {extension.TasksTableName} SET Status = @0, FinishedUtc = HeartbeatUtc WHERE TaskAlias = @1 AND Status = @2",
                    nameof(BackgroundTaskStatus.Interrupted), alias, nameof(BackgroundTaskStatus.Running)));

                foreach (var old in previous.Skip(RunsToKeep - 1))
                    await scope.Database.ExecuteAsync(new Sql($"DELETE FROM {extension.TasksTableName} WHERE Id = @0", old.Id));

                await scope.Database.ExecuteAsync(new Sql(
                    $"INSERT INTO {extension.TasksTableName} (Id, TaskAlias, Status, Processed, InputJson, CancelRequested, StartedUtc, HeartbeatUtc, StartedByKey, ServerName) "
                    + "VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8, @9)",
                    row.Id, row.TaskAlias, row.Status, row.Processed, row.InputJson, row.CancelRequested, row.StartedUtc, row.HeartbeatUtc, row.StartedByKey, row.ServerName));

                scope.Complete();
            }

            _runner.Start(task, new BackgroundTaskContext(row.Id, userKey, taskInput));
            return await ToRunAsync(row);
        }

        public async Task<BackgroundTaskResult> CancelAsync(ExtensionDefinition extension, Guid runId)
        {
            BackgroundTaskModel? row;

            using (var scope = _scopeProvider.CreateScope())
            {
                scope.EagerWriteLock(extension.LockId);
                row = await FetchAsync(scope.Database, extension, runId);

                if (row is null)
                    return BackgroundTaskErrors.NotFound;

                if (GetStatus(row, UtcNow) != BackgroundTaskStatus.Running)
                    return BackgroundTaskErrors.NotRunning;

                var requested = await scope.Database.ExecuteAsync(new Sql(
                    $"UPDATE {extension.TasksTableName} SET CancelRequested = @1 WHERE Id = @0 AND Status = @2",
                    runId, true, nameof(BackgroundTaskStatus.Running)));

                if (requested == 0)
                    return BackgroundTaskErrors.NotRunning;

                scope.Complete();
            }

            row.CancelRequested = true;
            _runner.Cancel(runId);
            return await ToRunAsync(row);
        }

        internal static BackgroundTaskStatus GetStatus(BackgroundTaskModel row, DateTime utcNow)
        {
            var status = Enum.Parse<BackgroundTaskStatus>(row.Status);

            return status == BackgroundTaskStatus.Running && utcNow - row.HeartbeatUtc > BackgroundTaskRunner.Timeout
                ? BackgroundTaskStatus.Interrupted
                : status;
        }

        private DateTime UtcNow => _timeProvider.GetUtcNow().UtcDateTime;

        private static RuleError? Validate(IBackgroundTask task, BackgroundTaskInput input)
        {
            try
            {
                return task.Validate(input);
            }
            catch (JsonException)
            {
                return BackgroundTaskErrors.InvalidInput;
            }
        }

        private static Sql RunsOf(ExtensionDefinition extension, string alias)
            => new($"SELECT * FROM {extension.TasksTableName} WHERE TaskAlias = @0 ORDER BY StartedUtc DESC, Id", alias);

        private static async Task<BackgroundTaskModel?> FetchAsync(IDatabaseQuery database, ExtensionDefinition extension, Guid runId)
            => (await database.FetchAsync<BackgroundTaskModel>(new Sql($"SELECT * FROM {extension.TasksTableName} WHERE Id = @0", runId))).FirstOrDefault();

        private async Task<BackgroundTaskRun> ToRunAsync(BackgroundTaskModel row)
        {
            var status = GetStatus(row, UtcNow);
            var finished = row.FinishedUtc ?? (status == BackgroundTaskStatus.Interrupted ? row.HeartbeatUtc : null);

            return new BackgroundTaskRun(
                row.Id,
                row.TaskAlias,
                status,
                row.Processed,
                row.Total,
                row.CancelRequested,
                DateTime.SpecifyKind(row.StartedUtc, DateTimeKind.Utc),
                finished is { } value ? DateTime.SpecifyKind(value, DateTimeKind.Utc) : null,
                row.StartedByKey,
                (await _userService.GetAsync(row.StartedByKey))?.Name);
        }
    }
}
