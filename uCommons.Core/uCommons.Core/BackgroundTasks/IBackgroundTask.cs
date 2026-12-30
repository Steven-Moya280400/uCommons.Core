using uCommons.Core.Extensions;
using uCommons.Core.Rules;

namespace uCommons.Core.BackgroundTasks
{
    public interface IBackgroundTask
    {
        ExtensionDefinition Extension { get; }

        string Alias { get; }

        RuleError? Validate(BackgroundTaskInput input) => null;

        Task RunAsync(BackgroundTaskContext context, CancellationToken cancellationToken);
    }
}
