using System.Text.Json;

namespace uCommons.Core.BackgroundTasks
{
    public sealed class BackgroundTaskInput
    {
        private readonly string? _json;

        internal BackgroundTaskInput(string? json) => _json = json;

        public static BackgroundTaskInput From(object? value)
            => new(value is null ? null : JsonSerializer.Serialize(value, JsonSerializerOptions.Web));

        internal string? Json => _json;

        public T Get<T>() where T : class, new()
            => _json is null ? new T() : JsonSerializer.Deserialize<T>(_json, JsonSerializerOptions.Web) ?? new T();
    }

    public sealed record BackgroundTaskProgress(int Processed, int? Total);

    public sealed class BackgroundTaskContext
    {
        private volatile BackgroundTaskProgress _progress = new(0, null);

        public BackgroundTaskContext(Guid runId, Guid userKey, BackgroundTaskInput input)
        {
            RunId = runId;
            UserKey = userKey;
            Input = input;
        }

        public Guid RunId { get; }

        public Guid UserKey { get; }

        public BackgroundTaskInput Input { get; }

        public BackgroundTaskProgress Progress => _progress;

        public void Report(int processed, int? total = null) => _progress = new BackgroundTaskProgress(processed, total);
    }
}
