namespace uCommons.Core.Authorization
{
    [AttributeUsage(AttributeTargets.Class)]
    public sealed class ExtensionSectionAttribute : Attribute
    {
        public const string Policy = "uCommonsExtensionSectionAccess";

        public ExtensionSectionAttribute(string alias) => Alias = alias;

        public string Alias { get; }
    }
}
