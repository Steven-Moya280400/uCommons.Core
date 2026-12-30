namespace uCommons.Core.Extensions
{
    public abstract class ExtensionDefinition
    {
        public abstract string Alias { get; }

        public abstract int LockId { get; }

        public abstract string AuditTableName { get; }

        public virtual string TasksTableName
            => throw new InvalidOperationException($"{GetType().Name} needs a {nameof(TasksTableName)} to run background tasks.");

        public virtual IReadOnlyCollection<string> AuditNameFields => ["Name"];

        public virtual void OnChanged()
        { }
    }
}
