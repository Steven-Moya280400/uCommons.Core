using System.Collections.Concurrent;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using NPoco;
using Umbraco.Cms.Infrastructure.Scoping;

namespace uCommons.Core.BackgroundTasks
{
    internal sealed class BackgroundTaskRunner : IHostedService
    {
        public static readonly TimeSpan Interval = TimeSpan.FromSeconds(2);
        public static readonly TimeSpan Timeout = TimeSpan.FromMinutes(1);

        private readonly ConcurrentDictionary<Guid, Execution> _executions = new();
        private readonly IScopeProvider _scopeProvider;
        private readonly TimeProvider _timeProvider;
        private readonly ILogger<BackgroundTaskRunner> _logger;
        private volatile bool _stopping;

        public BackgroundTaskRunner(IScopeProvider scopeProvider, TimeProvider timeProvider, ILogger<BackgroundTaskRunner> logger)
        {
            _scopeProvider = scopeProvider;
            _timeProvider = timeProvider;
            _logger = logger;
        }

        public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

        public async Task StopAsync(CancellationToken cancellationToken)
        {
            _stopping = true;
            var executions = _executions.Values.ToList();
            executions.ForEach(x => x.Interrupt());

            try
            {
                await Task.WhenAll(executions.Select(x => x.Finished.Task)).WaitAsync(cancellationToken);
            }
            catch (OperationCanceledException)
            {
                _logger.LogWarning("The site stopped before every background task did.");
            }
        }

        public void Start(IBackgroundTask task, BackgroundTaskContext context)
        {
            var execution = new Execution(task, context);
            _executions[context.RunId] = execution;

            if (_stopping)
                execution.Interrupt();

            using (ExecutionContext.SuppressFlow())
                _ = Task.Run(() => ExecuteAsync(execution));
        }

        public void Cancel(Guid runId)
        {
            if (_executions.TryGetValue(runId, out var execution))
                execution.Cancel();
        }

        private async Task ExecuteAsync(Execution execution)
        {
            try
            {
                using var stopBeating = new CancellationTokenSource();
                var beating = BeatAsync(execution, stopBeating.Token);
                var status = await RunAsync(execution);

                await stopBeating.CancelAsync();
                await beating;
                await FinishAsync(execution, status);
            }
            catch (Exception exception)
            {
                _logger.LogError(exception, "The result of the background task {Alias} could not be saved.", execution.Task.Alias);
            }
            finally
            {
                _executions.TryRemove(execution.Context.RunId, out _);
                execution.Finished.TrySetResult();
            }
        }

        private async Task<BackgroundTaskStatus> RunAsync(Execution execution)
        {
            try
            {
                execution.Token.ThrowIfCancellationRequested();
                await execution.Task.RunAsync(execution.Context, execution.Token);
                return BackgroundTaskStatus.Completed;
            }
            catch (OperationCanceledException) when (execution.Token.IsCancellationRequested)
            {
                return execution.CancelRequested ? BackgroundTaskStatus.Cancelled : BackgroundTaskStatus.Interrupted;
            }
            catch (Exception exception)
            {
                _logger.LogError(exception, "The background task {Alias} failed.", execution.Task.Alias);
                return BackgroundTaskStatus.Failed;
            }
        }

        private async Task BeatAsync(Execution execution, CancellationToken cancellationToken)
        {
            using var timer = new PeriodicTimer(Interval, _timeProvider);
            var last = _timeProvider.GetUtcNow();

            try
            {
                while (await timer.WaitForNextTickAsync(cancellationToken))
                {
                    try
                    {
                        await SaveProgressAsync(execution);
                        last = _timeProvider.GetUtcNow();
                    }
                    catch (Exception exception)
                    {
                        _logger.LogWarning(exception, "The progress of the background task {Alias} could not be saved.", execution.Task.Alias);

                        if (_timeProvider.GetUtcNow() - last > Timeout / 2)
                            execution.Interrupt();
                    }
                }
            }
            catch (OperationCanceledException)
            { }
        }

        private async Task SaveProgressAsync(Execution execution)
        {
            using var scope = _scopeProvider.CreateScope(autoComplete: true);
            var table = execution.Task.Extension.TasksTableName;
            var progress = execution.Context.Progress;

            var saved = await scope.Database.ExecuteAsync(new Sql(
                $"UPDATE {table} SET HeartbeatUtc = @1, Processed = @2, Total = @3 WHERE Id = @0 AND Status = @4",
                execution.Context.RunId, _timeProvider.GetUtcNow().UtcDateTime, progress.Processed, progress.Total, nameof(BackgroundTaskStatus.Running)));

            if (saved == 0)
                execution.Interrupt();
            else if (await scope.Database.ExecuteScalarAsync<bool>(new Sql($"SELECT CancelRequested FROM {table} WHERE Id = @0", execution.Context.RunId)))
                execution.Cancel();
        }

        private async Task FinishAsync(Execution execution, BackgroundTaskStatus status)
        {
            using var scope = _scopeProvider.CreateScope(autoComplete: true);
            var utcNow = _timeProvider.GetUtcNow().UtcDateTime;
            var progress = execution.Context.Progress;

            await scope.Database.ExecuteAsync(new Sql(
                $"UPDATE {execution.Task.Extension.TasksTableName} SET Status = @1, HeartbeatUtc = @2, FinishedUtc = @2, Processed = @3, Total = @4 WHERE Id = @0 AND Status = @5",
                execution.Context.RunId, status.ToString(), utcNow, progress.Processed, progress.Total, nameof(BackgroundTaskStatus.Running)));
        }

        private sealed class Execution(IBackgroundTask task, BackgroundTaskContext context)
        {
            private readonly CancellationTokenSource _cancellation = new();
            private volatile bool _cancelRequested;

            public IBackgroundTask Task => task;

            public BackgroundTaskContext Context => context;

            public CancellationToken Token => _cancellation.Token;

            public bool CancelRequested => _cancelRequested;

            public TaskCompletionSource Finished { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);

            public void Cancel()
            {
                _cancelRequested = true;
                Interrupt();
            }

            public void Interrupt() => _ = _cancellation.CancelAsync();
        }
    }
}
