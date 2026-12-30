using NPoco;

namespace uCommons.Core.BackgroundTasks
{
    [PrimaryKey("Id", AutoIncrement = false)]
    [ExplicitColumns]
    public class BackgroundTaskModel
    {
        [Column("Id")]
        public Guid Id { get; set; }

        [Column("TaskAlias")]
        public string TaskAlias { get; set; } = string.Empty;

        [Column("Status")]
        public string Status { get; set; } = string.Empty;

        [Column("Processed")]
        public int Processed { get; set; }

        [Column("Total")]
        public int? Total { get; set; }

        [Column("InputJson")]
        public string? InputJson { get; set; }

        [Column("CancelRequested")]
        public bool CancelRequested { get; set; }

        [Column("StartedUtc")]
        public DateTime StartedUtc { get; set; }

        [Column("HeartbeatUtc")]
        public DateTime HeartbeatUtc { get; set; }

        [Column("FinishedUtc")]
        public DateTime? FinishedUtc { get; set; }

        [Column("StartedByKey")]
        public Guid StartedByKey { get; set; }

        [Column("ServerName")]
        public string ServerName { get; set; } = string.Empty;
    }
}
