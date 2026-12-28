using NPoco;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Packaging;
using Umbraco.Cms.Infrastructure.Migrations;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;
using uCommons.Core.Entities;
using uCommons.Core.Extensions;
using uCommons.Core.Migrations;
using uCommons.Core.Rules;
using uCommons.Core.Settings;

namespace uCommons.Core.IntegrationTests.Sample
{
    public sealed class SampleExtension : ExtensionDefinition
    {
        public const string Section = "uCommons.Section.Sample";
        public const int Lock = -829601;
        public const string AuditTable = "uCommonsSampleAudit";

        private int _changes;

        public int Changes => _changes;

        public override string Alias => "uCommons.Sample";

        public override int LockId => Lock;

        public override string AuditTableName => AuditTable;

        public override IReadOnlyCollection<string> AuditNameFields => ["Title"];

        public override void OnChanged() => Interlocked.Increment(ref _changes);
    }

    [TableName(TABLENAME)]
    [PrimaryKey("Id", AutoIncrement = false)]
    [ExplicitColumns]
    public class SampleRule : UpdatedEntity, IVersionedEntity, ISortedEntity
    {
        public const string TABLENAME = "uCommonsSampleRule";

        [Column("Version")]
        public int Version { get; set; }

        [Column("SortOrder")]
        public int SortOrder { get; set; }

        [Column("Enabled")]
        public bool Enabled { get; set; }

        [Column("Title")]
        [Length(100)]
        public string Title { get; set; } = string.Empty;
    }

    public sealed class SampleRuleDefinition(SampleExtension extension) : IRuleDefinition<SampleRule>
    {
        public ExtensionDefinition Extension => extension;

        public string ModuleAlias => "Samples";

        public string TableName => SampleRule.TABLENAME;

        public IEnumerable<SampleRule> Sort(IEnumerable<SampleRule> rules) => rules.OrderBy(x => x.SortOrder).ThenBy(x => x.Id);

        public void Normalize(SampleRule rule) => rule.Title = (rule.Title ?? string.Empty).Trim();

        public RuleError? Validate(SampleRule rule)
            => rule.Title.Length is 0 or > 100 ? new RuleError("InvalidTitle", "The title is required.", "title") : null;
    }

    public class SampleSettings
    {
        public bool Enabled { get; set; } = true;

        public int Limit { get; set; } = 10;

        public List<string> Tags { get; set; } = [];
    }

    public sealed class SampleSettingsDefinition(SampleExtension extension) : ISettingsDefinition<SampleSettings>
    {
        public const string TABLENAME = "uCommonsSampleSettings";

        public ExtensionDefinition Extension => extension;

        public string ModuleAlias => "General";

        public string TableName => TABLENAME;

        public SampleSettings GetDefaults() => new();

        public void Normalize(SampleSettings values)
            => values.Tags = values.Tags.Select(x => x.Trim()).Where(x => x.Length > 0).ToList();

        public RuleError? Validate(SampleSettings values)
            => values.Limit < 1 ? new RuleError("InvalidLimit", "The limit must be at least 1.", "limit") : null;
    }

    public class SampleTablesMigration(IMigrationContext context) : ExtensionMigrationBase(context)
    {
        protected override async Task MigrateAsync()
        {
            CreateTable<SampleRule>(SampleRule.TABLENAME);
            CreateSettingsTable(SampleSettingsDefinition.TABLENAME);
            CreateAuditTable(SampleExtension.AuditTable);
            await AddLockAsync(SampleExtension.Lock, "uCommonsSample");
            await GrantSectionToAdministratorsAsync(SampleExtension.Section);
        }
    }

    public class SampleRepeatedMigration(IMigrationContext context) : SampleTablesMigration(context)
    { }

    public class SampleMigrationPlan() : PackageMigrationPlan("uCommons.Core.Sample")
    {
        protected override void DefinePlan()
        {
            To<SampleTablesMigration>(Guid.Parse("0d4c7f0e-52f5-4c0a-9a55-1f6f6f0b7a01"));
            To<SampleRepeatedMigration>(Guid.Parse("0d4c7f0e-52f5-4c0a-9a55-1f6f6f0b7a02"));
        }
    }

    public class SampleComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            builder.AddExtension<SampleExtension>()
                .AddRules<SampleRule, SampleRuleDefinition>()
                .AddSettings<SampleSettings, SampleSettingsDefinition>();
        }
    }
}
