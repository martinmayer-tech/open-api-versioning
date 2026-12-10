using System.Reflection;
using System.Text.RegularExpressions;
using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.ApplicationParts;

namespace Api.Versions;

/// <summary>Finds each <see cref="IVersionRetirement"/> in the application parts and keys it by its namespace version.</summary>
public sealed partial class RetiringVersions(ApplicationPartManager parts)
{
    private readonly Lazy<IReadOnlyDictionary<ApiVersion, Retirement>> _all = new(() => Find(parts));

    /// <summary>Each retiring version and its retirement.</summary>
    public IReadOnlyDictionary<ApiVersion, Retirement> All => _all.Value;

    private static Dictionary<ApiVersion, Retirement> Find(ApplicationPartManager parts)
    {
        var found = new Dictionary<ApiVersion, Retirement>();
        // AppSetup adds the Api assembly as a part again, so one assembly can appear twice.
        var types = parts.ApplicationParts.OfType<AssemblyPart>().SelectMany(part => part.Types).Distinct()
            .Where(type => !type.IsAbstract && typeof(IVersionRetirement).IsAssignableFrom(type));
        foreach (TypeInfo type in types)
        {
            var match = VersionNamespace().Match(type.Namespace ?? string.Empty);
            if (match.Success)
            {
                var version = new ApiVersion(int.Parse(match.Groups[1].Value, null), 0);
                found.Add(version, ((IVersionRetirement)Activator.CreateInstance(type)!).Retirement);
            }
        }

        return found;
    }

    [GeneratedRegex(@"^Api\.Versions\.V([0-9]+)$")]
    private static partial Regex VersionNamespace();
}
