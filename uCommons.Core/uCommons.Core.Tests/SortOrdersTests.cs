using uCommons.Core.Rules;
using Xunit;

namespace uCommons.Core.Tests
{
    public class SortOrdersTests
    {
        [Theory]
        [InlineData(10)]
        [InlineData(40, 10, 30, 20)]
        [InlineData(int.MaxValue, int.MaxValue)]
        public void The_next_rule_goes_last(int expected, params int[] others)
            => Assert.Equal(expected, SortOrders.Next(others));
    }
}
