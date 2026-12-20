using System.Text.Json;
using Api.Users;

namespace Api;

/// <summary>Answers a request whose <c>Host</c> is not a loopback name with the shared JSON 400 (ADR-0038, ADR-0043).</summary>
public sealed class LoopbackHostRule(RequestDelegate next)
{
    private static readonly byte[] Refusal = JsonSerializer.SerializeToUtf8Bytes(
        new ErrorBody(new ErrorDetail("HOST_NOT_ALLOWED", "The Host header is not a loopback name.")),
        JsonSerializerOptions.Web);

    /// <summary>Calls the next step for a loopback host, or writes the refusal.</summary>
    public Task InvokeAsync(HttpContext context)
    {
        if (IsAllowed(context.Request.Host.Value))
        {
            return next(context);
        }

        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.ContentLength = Refusal.Length;
        return context.Response.Body.WriteAsync(Refusal, context.RequestAborted).AsTask();
    }

    /// <summary>True for an allowed host name, in any case, with an optional port from 1 to 65535.</summary>
    public static bool IsAllowed(string? host)
    {
        if (string.IsNullOrEmpty(host))
        {
            return false;
        }

        // A bracketed IPv6 name ends at its bracket. Any other name ends at its first colon.
        var end = host.StartsWith('[') ? host.IndexOf(']') + 1 : host.IndexOf(':');
        if (end < 0)
        {
            end = host.Length;
        }

        var port = host[end..];
        return LoopbackUrls.AllowedHosts.Contains(host[..end], StringComparer.OrdinalIgnoreCase) && (port.Length == 0 || IsPort(port));
    }

    private static bool IsPort(string port) =>
        port[0] == ':'
        && port.Length is > 1 and <= 6
        && port.AsSpan(1).IndexOfAnyExceptInRange('0', '9') < 0
        && int.Parse(port.AsSpan(1), provider: null) is >= 1 and <= 65535;
}
