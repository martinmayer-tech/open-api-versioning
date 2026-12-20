namespace Api;

/// <summary>Sets <c>nosniff</c> on every response (ADR-0029).</summary>
public sealed class SecurityHeaders(RequestDelegate next)
{
    /// <summary>Adds the header before the rest of the pipeline writes the response.</summary>
    public Task InvokeAsync(HttpContext context)
    {
        context.Response.Headers.XContentTypeOptions = "nosniff";
        return next(context);
    }
}

/// <summary>
/// Puts <see cref="SecurityHeaders"/> and then <see cref="LoopbackHostRule"/> ahead of the host filter.
/// The host refusal thus carries <c>nosniff</c>, and the framework filter stays behind as a second layer.
/// </summary>
public sealed class SecurityHeadersStartupFilter : IStartupFilter
{
    /// <summary>Adds both middlewares before every other part of the pipeline.</summary>
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
    {
        app.UseMiddleware<SecurityHeaders>();
        app.UseMiddleware<LoopbackHostRule>();
        next(app);
    };
}
