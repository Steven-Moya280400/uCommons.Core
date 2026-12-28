using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using uCommons.Core.Settings;

namespace uCommons.Core.Controllers
{
    public abstract class SettingsControllerBase<TSettings> : ExtensionControllerBase
        where TSettings : class
    {
        private readonly ISettingsService<TSettings> _service;

        protected SettingsControllerBase(ISettingsService<TSettings> service, IBackOfficeSecurityAccessor securityAccessor)
            : base(securityAccessor)
            => _service = service;

        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<IActionResult> Get() => Ok(ToApiModel(await _service.GetAsync()));

        [HttpPut]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Save(SettingsApiModel<TSettings> model)
        {
            var result = await _service.SaveAsync(model.Values, model.Version, UserKey);
            return result.Settings is { } settings ? Ok(ToApiModel(settings)) : Failure(result.Error!);
        }

        private static SettingsApiModel<TSettings> ToApiModel(VersionedSettings<TSettings> settings)
            => new() { Values = settings.Values, Version = settings.Version };
    }

    public class SettingsApiModel<TSettings>
        where TSettings : class
    {
        public required TSettings Values { get; init; }

        public int Version { get; init; }
    }
}
