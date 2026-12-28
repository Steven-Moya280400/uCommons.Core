using NPoco;

namespace uCommons.Core.Settings
{
    [PrimaryKey("ModuleAlias", AutoIncrement = false)]
    [ExplicitColumns]
    public class SettingsModel
    {
        [Column("ModuleAlias")]
        public string ModuleAlias { get; set; } = string.Empty;

        [Column("Json")]
        public string Json { get; set; } = "{}";

        [Column("Version")]
        public int Version { get; set; }

        [Column("UpdatedUtc")]
        public DateTime UpdatedUtc { get; set; }

        [Column("UpdatedByKey")]
        public Guid UpdatedByKey { get; set; }
    }
}
