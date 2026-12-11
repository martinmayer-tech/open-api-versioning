namespace Api;

/// <summary>Sets <c>nosniff</c> on every response (ADR-0029). It runs first, so every later reply carries it.</summary>
public sealed class SecurityHeaders(RequestDelegate next)
{
    /// <summary>Adds the header before the rest of the pipeline writes the response.</summary>
    public Task InvokeAsync(HttpContext context)
    {
        context.Response.Headers.XContentTypeOptions = "nosniff";
        return next(context);
    }
}
