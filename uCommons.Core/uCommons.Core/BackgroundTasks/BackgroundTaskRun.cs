using uCommons.Core.Rules;

namespace uCommons.Core.BackgroundTasks
{
    public enum BackgroundTaskStatus
    {
        Running,
        Completed,
        Failed,
        Cancelled,
        Interrupted,
    }

    public sealed record BackgroundTaskRun(
        Guid Id,
        string TaskAlias,
        BackgroundTaskStatus Status,
        int Processed,
        int? Total,
        bool CancelRequested,
        DateTime StartedUtc,
        DateTime? FinishedUtc,
        Guid UserKey,
        string? UserName);

    public sealed record BackgroundTaskOverview(string Alias, BackgroundTaskRun? LastRun);

    public sealed record BackgroundTaskResult(BackgroundTaskRun? Run, RuleError? Error)
    {
        public static implicit operator BackgroundTaskResult(BackgroundTaskRun run) => new(run, null);

        public static implicit operator BackgroundTaskResult(RuleError error) => new(null, error);
    }

    public static class BackgroundTaskErrors
    {
        public static readonly RuleError NotFound = new(nameof(NotFound), "The task does not exist.");

        public static readonly RuleError AlreadyRunning = new(nameof(AlreadyRunning), "The task is already running.");

        public static readonly RuleError NotRunning = new(nameof(NotRunning), "The task is not running.");

        public static readonly RuleError InvalidInput = new(nameof(InvalidInput), "The input of the task is not valid.");
    }
}
