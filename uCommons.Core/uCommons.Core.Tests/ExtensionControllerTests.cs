using Microsoft.AspNetCore.Mvc;
using uCommons.Core.Controllers;
using uCommons.Core.Rules;
using Xunit;

namespace uCommons.Core.Tests
{
    public class ExtensionControllerTests
    {
        private sealed class Controller() : ExtensionControllerBase(null!)
        {
            public ObjectResult Fail(RuleError error) => Failure(error);
        }

        [Theory]
        [InlineData("NotFound", 404)]
        [InlineData("Conflict", 409)]
        [InlineData("AlreadyRunning", 409)]
        [InlineData("NotRunning", 409)]
        [InlineData("Anything", 400)]
        public void Errors_become_problem_details(string code, int status)
        {
            var result = new Controller().Fail(new RuleError(code, "Detail", "field"));
            var problem = Assert.IsType<ProblemDetails>(result.Value);

            Assert.Equal(status, result.StatusCode);
            Assert.Equal(status, problem.Status);
            Assert.Equal("Detail", problem.Detail);
            Assert.Equal(code, problem.Extensions["operationStatus"]);
            Assert.Equal("field", problem.Extensions["field"]);
        }
    }
}
