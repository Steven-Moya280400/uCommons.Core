using NPoco;
using uCommons.Core.Entities;

namespace uCommons.Core.Auditing
{
    public static class AuditActions
    {
        public const string Create = "Create";
        public const string Update = "Update";
        public const string Delete = "Delete";
    }

    [PrimaryKey("Id", AutoIncrement = false)]
    [ExplicitColumns]
    public class AuditModel : Entity
    {
        [Column("ModuleAlias")]
        public string ModuleAlias { get; set; } = string.Empty;

        [Column("EntityId")]
        public Guid? EntityId { get; set; }

        [Column("Action")]
        public string Action { get; set; } = string.Empty;

        [Column("ChangedUtc")]
        public DateTime ChangedUtc { get; set; }

        [Column("ChangedByKey")]
        public Guid ChangedByKey { get; set; }

        [Column("OldJson")]
        public string? OldJson { get; set; }

        [Column("NewJson")]
        public string? NewJson { get; set; }
    }
}
