namespace Api.Versions.V1;

/// <summary>Version 1 became deprecated on 2026-12-01 and retires at the end of 2027-06-30 (ADR-0021).</summary>
public sealed class VersionRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement { get; } = new(
        new DateTimeOffset(2026, 12, 1, 0, 0, 0, TimeSpan.Zero),
        new DateTimeOffset(2027, 6, 30, 23, 59, 59, TimeSpan.Zero));
}
