using Api.Versions;

namespace Api.Tests.Versions;

// Covers 0000014 REQ-002 AC-1: the header formats and the date rule.
public sealed class RetirementTests
{
    private static readonly DateTimeOffset Deprecated = new(2026, 12, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Sunset = new(2027, 6, 30, 23, 59, 59, TimeSpan.Zero);

    [Fact]
    public void FormatsBothHeaders()
    {
        var headers = new Retirement(Deprecated, Sunset).Headers();

        Assert.Equal("@1796083200", headers.Deprecation);
        Assert.Equal("Wed, 30 Jun 2027 23:59:59 GMT", headers.Sunset);
    }

    [Fact]
    public void SendsSunsetInGmtFromAnyOffset()
    {
        var plusOne = TimeSpan.FromHours(1);
        var headers = new Retirement(Deprecated.ToOffset(plusOne), Sunset.ToOffset(plusOne)).Headers();

        Assert.Equal("@1796083200", headers.Deprecation);
        Assert.Equal("Wed, 30 Jun 2027 23:59:59 GMT", headers.Sunset);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void RefusesASunsetThatIsNotAfterTheDeprecation(int days)
    {
        Assert.Throws<ArgumentException>(() => new Retirement(Sunset, Sunset.AddDays(days)));
    }
}
