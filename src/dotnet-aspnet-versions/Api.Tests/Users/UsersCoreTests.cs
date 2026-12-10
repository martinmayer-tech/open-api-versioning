using Api.Users;

namespace Api.Tests.Users;

// Covers REQ-001 AC-1, REQ-001 AC-2, and REQ-001 AC-3 at unit level.
public sealed class UsersCoreTests
{
    [Fact]
    public void SeedHoldsAdaAndAlan()
    {
        var users = new SeedUserService();

        Assert.Equal(new User(1, "Ada", "Lovelace"), users.Find(1));
        Assert.Equal(new User(2, "Alan", "Turing"), users.Find(2));
    }

    [Fact]
    public void SeedReturnsNullForUnknownId() => Assert.Null(new SeedUserService().Find(999));

    [Theory]
    [InlineData("1", 1)]
    [InlineData("007", 7)]
    [InlineData("999999999", 999999999)]
    public void TryParseAcceptsDigits(string raw, int expected)
    {
        Assert.True(UserId.TryParse(raw, out var id));
        Assert.Equal(expected, id);
    }

    [Theory]
    [InlineData("")]
    [InlineData("abc")]
    [InlineData("-1")]
    [InlineData("1.5")]
    [InlineData(" 1")]
    [InlineData("1000000000")]
    [InlineData("١")]
    [InlineData("1\n")]
    public void TryParseRejectsOtherValues(string raw) => Assert.False(UserId.TryParse(raw, out _));

    [Fact]
    public void NotFoundBodyNamesTheId()
    {
        var body = ErrorBody.NotFound(9);

        Assert.Equal("USER_NOT_FOUND", body.Error.Code);
        Assert.Equal("No user has id 9.", body.Error.Message);
    }

    [Fact]
    public void InvalidIdBodyQuotesTheValue()
    {
        var body = ErrorBody.InvalidId("abc");

        Assert.Equal("INVALID_ID", body.Error.Code);
        Assert.Equal("The id \"abc\" is not an integer.", body.Error.Message);
    }
}
