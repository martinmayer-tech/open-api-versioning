using System.Net;

namespace Api;

/// <summary>Finds each configured server address that is not loopback (ADR-0029, ADR-0034).</summary>
public static class LoopbackUrls
{
    /// <summary>The hosts that the host rule and the host filter allow, with any port. The list allows no write.</summary>
    public static readonly IReadOnlyList<string> AllowedHosts = Array.AsReadOnly(["localhost", "127.0.0.1", "[::1]"]);

    /// <summary>Returns each address from <c>urls</c>, the port keys, or a Kestrel endpoint that binds beyond loopback.</summary>
    public static IReadOnlyList<string> Refused(IConfiguration configuration)
    {
        var refused = new List<string>();
        foreach (var key in new[] { "http_ports", "https_ports" })
        {
            // A port-only key binds every interface.
            if (!string.IsNullOrWhiteSpace(configuration[key]))
            {
                refused.Add($"{key}={configuration[key]}");
            }
        }

        var urls = (configuration["urls"] ?? string.Empty).Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var endpoints = configuration.GetSection("Kestrel:Endpoints").GetChildren().Select(e => e["Url"]).OfType<string>();
        refused.AddRange(urls.Concat(endpoints).Where(url => !IsLoopback(url)));
        return refused;
    }

    private static bool IsLoopback(string url)
    {
        var start = url.IndexOf("://", StringComparison.Ordinal);
        var rest = start < 0 ? url : url[(start + 3)..];
        var host = rest.StartsWith('[') ? rest[..(rest.IndexOf(']') + 1)] : rest.Split(':', '/')[0];
        if (host.Equals("localhost", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return IPAddress.TryParse(host.Trim('[', ']'), out var address) && IPAddress.IsLoopback(address);
    }
}
