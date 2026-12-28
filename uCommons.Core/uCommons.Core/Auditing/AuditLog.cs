using System.Text.Json;
using System.Text.Json.Nodes;
using NPoco;
using uCommons.Core.Entities;
using uCommons.Core.Extensions;

namespace uCommons.Core.Auditing
{
    public static class AuditLog
    {
        private static readonly string[] NotRecorded =
            [nameof(Entity.Id), nameof(IVersionedEntity.Version), nameof(UpdatedEntity.UpdatedUtc), nameof(UpdatedEntity.UpdatedByKey)];

        public static async Task AddAsync(
            IDatabase database, ExtensionDefinition extension, string module, Guid? entityId, object? before, object? after, Guid userKey, DateTime utcNow, bool onlyDifferences = false)
        {
            var oldValues = ToJson(before);
            var newValues = ToJson(after);

            if (oldValues is not null && newValues is not null)
            {
                var same = oldValues.Where(x => JsonNode.DeepEquals(x.Value, newValues[x.Key])).Select(x => x.Key).ToList();

                if (same.Count == oldValues.Count)
                    return;

                if (onlyDifferences)
                {
                    foreach (var name in same)
                    {
                        oldValues.Remove(name);
                        newValues.Remove(name);
                    }
                }
            }

            var action = before is null ? AuditActions.Create : after is null ? AuditActions.Delete : AuditActions.Update;

            await database.ExecuteAsync(new Sql(
                $"INSERT INTO {extension.AuditTableName} (Id, ModuleAlias, EntityId, Action, ChangedUtc, ChangedByKey, OldJson, NewJson) VALUES (@0, @1, @2, @3, @4, @5, @6, @7)",
                Guid.NewGuid(), module, entityId!, action, utcNow, userKey, oldValues?.ToJsonString()!, newValues?.ToJsonString()!));
        }

        private static JsonObject? ToJson(object? value)
        {
            if (value is null)
                return null;

            var json = JsonSerializer.SerializeToNode(value, value.GetType())!.AsObject();

            foreach (var name in NotRecorded)
                json.Remove(name);

            return json;
        }
    }
}
