using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Routing;
using uCommons.Core.Auditing;
using uCommons.Core.Authorization;
using uCommons.Core.Controllers;
using uCommons.Core.Rules;

namespace uCommons.Core.IntegrationTests.Sample
{
    public class SampleRuleApiModel : RuleApiModel
    {
        public int SortOrder { get; set; }

        public string? Title { get; set; }
    }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/rules")]
    public class SampleRulesController(IRuleService<SampleRule> service, IBackOfficeSecurityAccessor securityAccessor)
        : RulesControllerBase<SampleRule, SampleRuleApiModel>(service, securityAccessor)
    {
        protected override SampleRuleApiModel ToApiModel(SampleRule rule) => new() { SortOrder = rule.SortOrder, Title = rule.Title };

        protected override SampleRule ToRule(SampleRuleApiModel model) => new() { SortOrder = model.SortOrder, Title = model.Title! };
    }

    [ExtensionSection(SampleExtension.Section)]
    [BackOfficeRoute("ucommons-sample/api/v1/audit")]
    public class SampleAuditController(IAuditService service, SampleExtension extension, IBackOfficeSecurityAccessor securityAccessor)
        : AuditControllerBase(service, extension, securityAccessor)
    { }

    [BackOfficeRoute("ucommons-sample/api/v1/no-section")]
    public class SampleWithoutSectionController(IBackOfficeSecurityAccessor securityAccessor) : ExtensionControllerBase(securityAccessor)
    {
        [HttpGet]
        public IActionResult Get() => Ok();
    }
}
