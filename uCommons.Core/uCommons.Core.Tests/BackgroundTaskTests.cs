using uCommons.Core.BackgroundTasks;
using Xunit;

namespace uCommons.Core.Tests
{
    public class BackgroundTaskTests
    {
        private static readonly DateTime _now = new(2026, 12, 30, 12, 0, 0, DateTimeKind.Utc);

        private sealed class Input
        {
            public int Items { get; set; } = 3;
        }

        [Theory]
        [InlineData("Running", 0, BackgroundTaskStatus.Running)]
        [InlineData("Running", 60, BackgroundTaskStatus.Running)]
        [InlineData("Running", 61, BackgroundTaskStatus.Interrupted)]
        [InlineData("Completed", 61, BackgroundTaskStatus.Completed)]
        public void A_run_without_a_recent_heartbeat_was_interrupted(string status, int seconds, BackgroundTaskStatus expected)
            => Assert.Equal(expected, BackgroundTaskService.GetStatus(new BackgroundTaskModel { Status = status, HeartbeatUtc = _now.AddSeconds(-seconds) }, _now));

        [Fact]
        public void The_input_has_defaults_and_survives_as_json()
        {
            Assert.Equal(3, BackgroundTaskInput.From(null).Get<Input>().Items);
            Assert.Equal(7, BackgroundTaskInput.From(new { items = 7 }).Get<Input>().Items);
        }

        [Fact]
        public void The_context_keeps_the_last_progress()
        {
            var context = new BackgroundTaskContext(Guid.NewGuid(), Guid.NewGuid(), BackgroundTaskInput.From(null));
            Assert.Equal(new BackgroundTaskProgress(0, null), context.Progress);
            context.Report(1, 5);
            context.Report(2, 5);
            Assert.Equal(new BackgroundTaskProgress(2, 5), context.Progress);
        }
    }
}
