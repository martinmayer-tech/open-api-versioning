using Asp.Versioning;

namespace Api.Versions;

/// <summary>
/// Adds <c>Deprecation</c> and <c>Sunset</c> to every response under <c>/api/{version}/</c> of a retiring version.
/// It parses the segment as routing does, so aliases such as <c>v1.0</c> keep the headers.
/// It sets them before the endpoint runs, so routing and error responses keep them too.
/// </summary>
public sealed class RetirementHeaders(RequestDelegate next, RetiringVersions retiring, IApiVersionParser parser)
{
    /// <summary>Sets the headers when the request names a retiring version, then calls the next step.</summary>
    public Task InvokeAsync(HttpContext context)
    {
        if (VersionOf(context.Request.Path) is { } version && retiring.All.TryGetValue(version, out var retirement))
        {
            var (deprecation, sunset) = retirement.Headers();
            context.Response.Headers["Deprecation"] = deprecation;
            context.Response.Headers["Sunset"] = sunset;
        }

        return next(context);
    }

    private ApiVersion? VersionOf(PathString path)
    {
        var segments = (path.Value ?? string.Empty).Split('/');
        // "/api/v1/users" splits to "", "api", "v1", "users". A version path needs a segment after the version.
        if (segments.Length < 4 || segments[0].Length != 0 || !segments[1].Equals("api", StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var segment = segments[2];
        if (segment.Length < 2 || (segment[0] != 'v' && segment[0] != 'V'))
        {
            return null;
        }

        return parser.TryParse(segment.AsSpan(1), out var version) ? version : null;
    }
}
