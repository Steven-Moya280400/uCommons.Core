using uCommons.Core.Extensions;
using uCommons.Core.Rules;

namespace uCommons.Core.Settings
{
    public interface ISettingsDefinition<TSettings>
        where TSettings : class
    {
        ExtensionDefinition Extension { get; }

        string ModuleAlias { get; }

        string TableName { get; }

        TSettings GetDefaults();

        void Normalize(TSettings values);

        RuleError? Validate(TSettings values);
    }
}
