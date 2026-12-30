using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Authorization;
using uCommons.Core.Authorization;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Rules;

namespace uCommons.Core.Controllers
{
    [ApiController]
    [Authorize(Policy = AuthorizationPolicies.BackOfficeAccess)]
    [Authorize(Policy = ExtensionSectionAttribute.Policy)]
    public abstract class ExtensionControllerBase : ControllerBase
    {
        private readonly IBackOfficeSecurityAccessor _securityAccessor;

        protected ExtensionControllerBase(IBackOfficeSecurityAccessor securityAccessor)
            => _securityAccessor = securityAccessor;

        protected Guid UserKey => _securityAccessor.BackOfficeSecurity?.CurrentUser?.Key ?? Guid.Empty;

        protected ObjectResult Failure(RuleError error)
        {
            var statusCode = error.Code switch
            {
                nameof(RuleError.NotFound) => StatusCodes.Status404NotFound,
                nameof(RuleError.Conflict) or nameof(BackgroundTaskErrors.AlreadyRunning) or nameof(BackgroundTaskErrors.NotRunning) => StatusCodes.Status409Conflict,
                _ => StatusCodes.Status400BadRequest,
            };

            var problem = new ProblemDetails { Status = statusCode, Title = error.Code, Detail = error.Detail, Type = "Error" };
            problem.Extensions["operationStatus"] = error.Code;
            problem.Extensions["field"] = error.Field;

            return new ObjectResult(problem) { StatusCode = statusCode };
        }
    }
}
