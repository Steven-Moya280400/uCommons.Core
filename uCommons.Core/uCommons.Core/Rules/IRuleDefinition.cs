using uCommons.Core.Extensions;

namespace uCommons.Core.Rules
{
    public interface IRuleDefinition<TModel>
    {
        ExtensionDefinition Extension { get; }

        string ModuleAlias { get; }

        string TableName { get; }

        IEnumerable<TModel> Sort(IEnumerable<TModel> rules);

        void Normalize(TModel rule);

        RuleError? Validate(TModel rule);
    }
}
