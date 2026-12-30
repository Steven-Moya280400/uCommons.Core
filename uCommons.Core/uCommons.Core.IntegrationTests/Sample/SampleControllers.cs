using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Routing;
using uCommons.Core.Auditing;
using uCommons.Core.Authorization;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Controllers;
using uCommons.Core.Rules;
using uCommons.Core.Settings;

namespace uCommons.Core.IntegrationTests.Sample
{
    public class SampleRuleApiModel : RuleApiModel
    {
        public int SortOrder { get; set; }

        public bool Enabled { get; set; }

        public string? Title { get; set; }
    }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/rules")]
    public class SampleRulesController(IRuleService<SampleRule> service, IBackOfficeSecurityAccessor securityAccessor)
        : RulesControllerBase<SampleRule, SampleRuleApiModel>(service, securityAccessor)
    {
        protected override SampleRuleApiModel ToApiModel(SampleRule rule) => new() { SortOrder = rule.SortOrder, Enabled = rule.Enabled, Title = rule.Title };

        protected override SampleRule ToRule(SampleRuleApiModel model) => new() { SortOrder = model.SortOrder, Enabled = model.Enabled, Title = model.Title! };
    }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/audit")]
    public class SampleAuditController(IAuditService service, SampleExtension extension, IBackOfficeSecurityAccessor securityAccessor)
        : AuditControllerBase(service, extension, securityAccessor)
    { }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/settings")]
    public class SampleSettingsController(ISettingsService<SampleSettings> service, IBackOfficeSecurityAccessor securityAccessor)
        : SettingsControllerBase<SampleSettings>(service, securityAccessor)
    { }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/tasks")]
    public class SampleTasksController(IBackgroundTaskService service, SampleExtension extension, IBackOfficeSecurityAccessor securityAccessor)
        : BackgroundTasksControllerBase(service, extension, securityAccessor)
    { }

    [BackOfficeRoute("ucommons-sample/api/v1/no-section")]
    public class SampleWithoutSectionController(IBackOfficeSecurityAccessor securityAccessor) : ExtensionControllerBase(securityAccessor)
    {
        [HttpGet]
        public IActionResult Get() => Ok();
    }
}
