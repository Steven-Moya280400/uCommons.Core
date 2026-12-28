using NPoco;

namespace uCommons.Core.Entities
{
    public abstract class UpdatedEntity : Entity
    {
        [Column("UpdatedUtc")]
        public DateTime UpdatedUtc { get; set; }

        [Column("UpdatedByKey")]
        public Guid UpdatedByKey { get; set; }
    }
}
