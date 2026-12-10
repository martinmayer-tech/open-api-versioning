// A retirement for the probe version. Only ConventionTests and RetirementHeaderTests load it.
namespace Api.Versions.V3;

/// <summary>Marks the probe version 3 as retiring.</summary>
public sealed class VersionRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement { get; } = new(
        new DateTimeOffset(2030, 1, 1, 0, 0, 0, TimeSpan.Zero),
        new DateTimeOffset(2031, 1, 1, 0, 0, 0, TimeSpan.Zero));
}
