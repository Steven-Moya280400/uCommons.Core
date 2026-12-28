using System.Text.Json;
using System.Text.Json.Nodes;
using NPoco;
using Umbraco.Cms.Infrastructure.Scoping;
using uCommons.Core.Auditing;
using uCommons.Core.Caching;
using uCommons.Core.Rules;

namespace uCommons.Core.Settings
{
    internal sealed class SettingsService<TSettings> : ISettingsService<TSettings>
        where TSettings : class
    {
        private readonly ISettingsDefinition<TSettings> _definition;
        private readonly IScopeProvider _scopeProvider;
        private readonly IExtensionRefresher _refresher;
        private readonly TimeProvider _timeProvider;

        public SettingsService(
            ISettingsDefinition<TSettings> definition,
            IScopeProvider scopeProvider,
            IExtensionRefresher refresher,
            TimeProvider timeProvider)
        {
            _definition = definition;
            _scopeProvider = scopeProvider;
            _refresher = refresher;
            _timeProvider = timeProvider;
        }

        public async Task<VersionedSettings<TSettings>> GetAsync()
        {
            using var scope = _scopeProvider.CreateScope(autoComplete: true);
            var row = await FetchAsync(scope.Database);
            return new VersionedSettings<TSettings>(Merge(row), row?.Version ?? 0);
        }

        public async Task<SettingsResult<TSettings>> SaveAsync(TSettings values, int version, Guid userKey)
        {
            _definition.Normalize(values);

            if (_definition.Validate(values) is { } error)
                return new SettingsResult<TSettings>(null, error);

            using (var scope = _scopeProvider.CreateScope())
            {
                scope.EagerWriteLock(_definition.Extension.LockId);
                var row = await FetchAsync(scope.Database);

                if ((row?.Version ?? 0) != version)
                    return new SettingsResult<TSettings>(null, RuleError.Conflict);

                var json = GetChanges(values).ToJsonString();
                var utcNow = _timeProvider.GetUtcNow().UtcDateTime;

                await scope.Database.ExecuteAsync(row is null
                    ? new Sql(
                        $"INSERT INTO {_definition.TableName} (ModuleAlias, Json, Version, UpdatedUtc, UpdatedByKey) VALUES (@0, @1, @2, @3, @4)",
                        _definition.ModuleAlias, json, version + 1, utcNow, userKey)
                    : new Sql(
                        $"UPDATE {_definition.TableName} SET Json = @1, Version = @2, UpdatedUtc = @3, UpdatedByKey = @4 WHERE ModuleAlias = @0",
                        _definition.ModuleAlias, json, version + 1, utcNow, userKey));

                await AuditLog.AddAsync(
                    scope.Database, _definition.Extension, _definition.ModuleAlias, null, Merge(row), values, userKey, utcNow, onlyDifferences: true);

                scope.Complete();
            }

            _refresher.RefreshAllServers(_definition.Extension);
            return new SettingsResult<TSettings>(new VersionedSettings<TSettings>(values, version + 1));
        }

        private async Task<SettingsModel?> FetchAsync(IDatabaseQuery database)
            => (await database.FetchAsync<SettingsModel>(new Sql($"SELECT * FROM {_definition.TableName} WHERE ModuleAlias = @0", _definition.ModuleAlias)))
                .FirstOrDefault();

        private TSettings Merge(SettingsModel? row)
        {
            var values = ToJson(_definition.GetDefaults());

            foreach (var (name, value) in JsonNode.Parse(row?.Json ?? "{}")!.AsObject())
                values[name] = value?.DeepClone();

            return values.Deserialize<TSettings>()!;
        }

        private JsonObject GetChanges(TSettings values)
        {
            var defaults = ToJson(_definition.GetDefaults());
            var changes = new JsonObject();

            foreach (var (name, value) in ToJson(values))
            {
                if (!JsonNode.DeepEquals(defaults[name], value))
                    changes[name] = value?.DeepClone();
            }

            return changes;
        }

        private static JsonObject ToJson(TSettings values) => JsonSerializer.SerializeToNode(values)!.AsObject();
    }
}
