using System.Globalization;
using System.Text.RegularExpressions;
using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.ApplicationParts;

namespace Api.Versions;

/// <summary>Finds each <see cref="IVersionRetirement"/> in the application parts and keys it by its namespace version.</summary>
/// <remarks>The constructor reads every retirement at once, so a bad declaration fails on the first resolve (ADR-0043).</remarks>
public sealed partial class RetiringVersions(ApplicationPartManager parts)
{
    // AppSetup adds the Api assembly as a part again, so one type can appear twice.

    /// <summary>Each retiring version and its retirement.</summary>
    public IReadOnlyDictionary<ApiVersion, Retirement> All { get; } =
        Find(parts.ApplicationParts.OfType<IApplicationPartTypeProvider>().SelectMany(part => part.Types).Distinct());

    /// <summary>Keys each retirement among <paramref name="types"/> by the version its namespace names.</summary>
    /// <exception cref="InvalidOperationException">A retirement sits outside a version namespace, fails to build, or repeats a version.</exception>
    public static IReadOnlyDictionary<ApiVersion, Retirement> Find(IEnumerable<Type> types)
    {
        var found = new Dictionary<ApiVersion, (Type Type, Retirement Retirement)>();
        foreach (var type in types.Where(type => !type.IsAbstract && typeof(IVersionRetirement).IsAssignableFrom(type)))
        {
            var version = VersionOf(type.Namespace)
                ?? throw new InvalidOperationException($"The retirement {type.FullName} must sit in a namespace Api.Versions.VN, with N from 1.");
            if (found.TryGetValue(version, out var earlier))
            {
                throw new InvalidOperationException($"Version {version} has two retirements: {earlier.Type.FullName} and {type.FullName}.");
            }

            found[version] = (type, Create(type));
        }

        return found.ToDictionary(pair => pair.Key, pair => pair.Value.Retirement);
    }

    /// <summary>Returns the version that a namespace <c>Api.Versions.VN</c> names, or null for any other namespace.</summary>
    public static ApiVersion? VersionOf(string? ns)
    {
        var match = VersionNamespace().Match(ns ?? string.Empty);
        return match.Success && int.TryParse(match.Groups[1].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var major)
            ? new ApiVersion(major, 0)
            : null;
    }

    private static Retirement Create(Type type)
    {
        Retirement? retirement;
        try
        {
            retirement = ((IVersionRetirement)Activator.CreateInstance(type)!).Retirement;
        }
        catch (Exception e) when (e is MissingMethodException or System.Reflection.TargetInvocationException or ArgumentException)
        {
            throw new InvalidOperationException($"The retirement {type.FullName} failed to build: {e.GetBaseException().Message}", e);
        }

        return retirement ?? throw new InvalidOperationException($"The retirement {type.FullName} returned no retirement.");
    }

    [GeneratedRegex(@"^Api\.Versions\.V([1-9][0-9]*)$")]
    private static partial Regex VersionNamespace();
}
