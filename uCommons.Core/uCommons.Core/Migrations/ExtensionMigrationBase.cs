using NPoco;
using Umbraco.Cms.Core;
using Umbraco.Cms.Infrastructure.Migrations;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;
using uCommons.Core.Auditing;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Settings;

namespace uCommons.Core.Migrations
{
    public abstract class ExtensionMigrationBase : AsyncMigrationBase
    {
        protected ExtensionMigrationBase(IMigrationContext context) : base(context) { }

        protected void CreateTable<TModel>(string tableName)
        {
            if (!TableExists(tableName))
                Create.Table<TModel>().Do();
        }

        protected void CreateAuditTable(string tableName)
        {
            if (TableExists(tableName))
                return;

            var text = SqlSyntax.GetSpecialDbType(SpecialDbType.NVARCHARMAX);

            Create.Table(tableName)
                .WithColumn(nameof(AuditModel.Id)).AsGuid().NotNullable().PrimaryKey($"PK_{tableName}")
                .WithColumn(nameof(AuditModel.ModuleAlias)).AsString(100).NotNullable()
                .WithColumn(nameof(AuditModel.EntityId)).AsGuid().Nullable()
                .WithColumn(nameof(AuditModel.Action)).AsString(20).NotNullable()
                .WithColumn(nameof(AuditModel.ChangedUtc)).AsDateTime().NotNullable()
                .WithColumn(nameof(AuditModel.ChangedByKey)).AsGuid().NotNullable()
                .WithColumn(nameof(AuditModel.OldJson)).AsCustom(text).Nullable()
                .WithColumn(nameof(AuditModel.NewJson)).AsCustom(text).Nullable()
                .Do();
        }

        protected void CreateSettingsTable(string tableName)
        {
            if (TableExists(tableName))
                return;

            Create.Table(tableName)
                .WithColumn(nameof(SettingsModel.ModuleAlias)).AsString(100).NotNullable().PrimaryKey($"PK_{tableName}")
                .WithColumn(nameof(SettingsModel.Json)).AsCustom(SqlSyntax.GetSpecialDbType(SpecialDbType.NVARCHARMAX)).NotNullable()
                .WithColumn(nameof(SettingsModel.Version)).AsInt32().NotNullable()
                .WithColumn(nameof(SettingsModel.UpdatedUtc)).AsDateTime().NotNullable()
                .WithColumn(nameof(SettingsModel.UpdatedByKey)).AsGuid().NotNullable()
                .Do();
        }

        protected void CreateTasksTable(string tableName)
        {
            if (TableExists(tableName))
                return;

            Create.Table(tableName)
                .WithColumn(nameof(BackgroundTaskModel.Id)).AsGuid().NotNullable().PrimaryKey($"PK_{tableName}")
                .WithColumn(nameof(BackgroundTaskModel.TaskAlias)).AsString(100).NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.Status)).AsString(20).NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.Processed)).AsInt32().NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.Total)).AsInt32().Nullable()
                .WithColumn(nameof(BackgroundTaskModel.InputJson)).AsCustom(SqlSyntax.GetSpecialDbType(SpecialDbType.NVARCHARMAX)).Nullable()
                .WithColumn(nameof(BackgroundTaskModel.CancelRequested)).AsBoolean().NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.StartedUtc)).AsDateTime().NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.HeartbeatUtc)).AsDateTime().NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.FinishedUtc)).AsDateTime().Nullable()
                .WithColumn(nameof(BackgroundTaskModel.StartedByKey)).AsGuid().NotNullable()
                .WithColumn(nameof(BackgroundTaskModel.ServerName)).AsString(255).NotNullable()
                .Do();
        }

        protected async Task AddLockAsync(int id, string name)
        {
            const string table = Constants.DatabaseSchema.Tables.Lock;

            if (await Database.ExecuteScalarAsync<int>(new Sql($"SELECT COUNT(*) FROM {table} WHERE id = @0", id)) == 0)
                await Database.ExecuteAsync(new Sql($"INSERT INTO {table} (id, value, name) VALUES (@0, 1, @1)", id, name));
        }

        protected Task GrantSectionToAdministratorsAsync(string sectionAlias)
            => Database.ExecuteAsync(new Sql(
                $"INSERT INTO {Constants.DatabaseSchema.Tables.UserGroup2App} (userGroupId, app) "
                + $"SELECT g.id, @0 FROM {Constants.DatabaseSchema.Tables.UserGroup} g WHERE g.userGroupAlias = @1 "
                + $"AND NOT EXISTS (SELECT 1 FROM {Constants.DatabaseSchema.Tables.UserGroup2App} a WHERE a.userGroupId = g.id AND a.app = @0)",
                sectionAlias, Constants.Security.AdminGroupAlias));
    }
}
