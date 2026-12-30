using System.Text.Json;

namespace uCommons.Core.BackgroundTasks
{
    public sealed class BackgroundTaskInput
    {
        private static readonly JsonSerializerOptions _options = new(JsonSerializerDefaults.Web);

        private readonly string? _json;

        internal BackgroundTaskInput(string? json) => _json = json;

        public static BackgroundTaskInput From(object? value)
            => new(value is null ? null : JsonSerializer.Serialize(value, _options));

        internal string? Json => _json;

        public T Get<T>() where T : class, new()
            => _json is null ? new T() : JsonSerializer.Deserialize<T>(_json, _options) ?? new T();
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
