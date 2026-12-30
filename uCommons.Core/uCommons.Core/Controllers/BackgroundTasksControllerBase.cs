using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Umbraco.Cms.Core.Security;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Extensions;

namespace uCommons.Core.Controllers
{
    public abstract class BackgroundTasksControllerBase : ExtensionControllerBase
    {
        private readonly IBackgroundTaskService _service;
        private readonly ExtensionDefinition _extension;

        protected BackgroundTasksControllerBase(IBackgroundTaskService service, ExtensionDefinition extension, IBackOfficeSecurityAccessor securityAccessor)
            : base(securityAccessor)
        {
            _service = service;
            _extension = extension;
        }

        [HttpGet]
        [ProducesResponseType(typeof(IEnumerable<BackgroundTaskResponseModel>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll()
            => Ok((await _service.GetAllAsync(_extension)).Select(x => new BackgroundTaskResponseModel
            {
                Alias = x.Alias,
                LastRun = x.LastRun is null ? null : ToApiModel(x.LastRun),
            }));

        [HttpGet("runs/{id:guid}")]
        [ProducesResponseType(typeof(BackgroundTaskRunResponseModel), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Get(Guid id)
            => await _service.GetAsync(_extension, id) is { } run ? Ok(ToApiModel(run)) : Failure(BackgroundTaskErrors.NotFound);

        [HttpPost("{alias}/start")]
        [ProducesResponseType(typeof(BackgroundTaskRunResponseModel), StatusCodes.Status202Accepted)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Start(string alias, [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] JsonElement? input = null)
            => ToResponse(await _service.StartAsync(_extension, alias, input, UserKey));

        [HttpPost("runs/{id:guid}/cancel")]
        [ProducesResponseType(typeof(BackgroundTaskRunResponseModel), StatusCodes.Status202Accepted)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Cancel(Guid id) => ToResponse(await _service.CancelAsync(_extension, id));

        private ObjectResult ToResponse(BackgroundTaskResult result)
            => result.Run is { } run ? Accepted(ToApiModel(run)) : Failure(result.Error!);

        private static BackgroundTaskRunResponseModel ToApiModel(BackgroundTaskRun run) => new()
        {
            Id = run.Id,
            Task = run.TaskAlias,
            Status = run.Status.ToString(),
            Processed = run.Processed,
            Total = run.Total,
            CancelRequested = run.CancelRequested,
            StartedUtc = run.StartedUtc,
            FinishedUtc = run.FinishedUtc,
            UserName = run.UserName,
        };
    }

    public class BackgroundTaskResponseModel
    {
        public required string Alias { get; init; }

        public BackgroundTaskRunResponseModel? LastRun { get; init; }
    }

    public class BackgroundTaskRunResponseModel
    {
        public required Guid Id { get; init; }

        public required string Task { get; init; }

        public required string Status { get; init; }

        public int Processed { get; init; }

        public int? Total { get; init; }

        public bool CancelRequested { get; init; }

        public DateTime StartedUtc { get; init; }

        public DateTime? FinishedUtc { get; init; }

        public string? UserName { get; init; }
    }
}
