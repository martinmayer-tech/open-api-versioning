using System.Globalization;

namespace Api.Versions;

/// <summary>The deprecation and sunset times of one major version.</summary>
public sealed record Retirement
{
    /// <summary>Creates a retirement. The sunset must come after the deprecation.</summary>
    public Retirement(DateTimeOffset deprecatedAt, DateTimeOffset sunsetAt)
    {
        if (sunsetAt <= deprecatedAt)
        {
            throw new ArgumentException("The sunset must come after the deprecation.", nameof(sunsetAt));
        }

        DeprecatedAt = deprecatedAt;
        SunsetAt = sunsetAt;
    }

    /// <summary>The time the version became deprecated.</summary>
    public DateTimeOffset DeprecatedAt { get; }

    /// <summary>The time after which the version may stop responding.</summary>
    public DateTimeOffset SunsetAt { get; }

    /// <summary>The <c>Deprecation</c> value (RFC 9745) and the <c>Sunset</c> value (RFC 8594).</summary>
    public (string Deprecation, string Sunset) Headers() =>
        ("@" + DeprecatedAt.ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture),
         SunsetAt.UtcDateTime.ToString("r", CultureInfo.InvariantCulture));
}
