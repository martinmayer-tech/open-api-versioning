namespace Api.Versions;

/// <summary>
/// Marks a version as retiring. Put one class in the version's <c>Api.Versions.VN</c> namespace.
/// The namespace alone gives the version, as it does for controllers (ADR-0012, ADR-0026).
/// </summary>
public interface IVersionRetirement
{
    /// <summary>The deprecation and sunset times of the version.</summary>
    Retirement Retirement { get; }
}
