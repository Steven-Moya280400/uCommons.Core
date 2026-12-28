using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using uCommons.Core.Auditing;
using uCommons.Core.Extensions;

namespace uCommons.Core.Controllers
{
    public abstract class AuditControllerBase : ExtensionControllerBase
    {
        private const int MaxPageSize = 100;

        private readonly IAuditService _service;
        private readonly ExtensionDefinition _extension;

        protected AuditControllerBase(IAuditService service, ExtensionDefinition extension, IBackOfficeSecurityAccessor securityAccessor)
            : base(securityAccessor)
        {
            _service = service;
            _extension = extension;
        }

        [HttpGet]
        [ProducesResponseType(typeof(PagedAuditResponseModel), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll(int skip = 0, int take = 50)
        {
            var (items, total) = await _service.GetPagedAsync(_extension, Math.Max(skip, 0), Math.Clamp(take, 1, MaxPageSize));
            return Ok(new PagedAuditResponseModel { Total = total, Items = items });
        }
    }

    public class PagedAuditResponseModel
    {
        public required long Total { get; init; }

        public required IEnumerable<AuditEntry> Items { get; init; }
    }
}
