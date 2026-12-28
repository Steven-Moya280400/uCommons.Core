using uCommons.Core.Rules;

namespace uCommons.Core.Settings
{
    public sealed record VersionedSettings<TSettings>(TSettings Values, int Version)
        where TSettings : class;

    public sealed record SettingsResult<TSettings>(VersionedSettings<TSettings>? Settings, RuleError? Error = null)
        where TSettings : class;

    public interface ISettingsService<TSettings>
        where TSettings : class
    {
        Task<VersionedSettings<TSettings>> GetAsync();

        Task<SettingsResult<TSettings>> SaveAsync(TSettings values, int version, Guid userKey);
    }
}
