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

/// <summary>Puts <see cref="SecurityHeaders"/> ahead of the host filter, so its 400 carries <c>nosniff</c> too.</summary>
public sealed class SecurityHeadersStartupFilter : IStartupFilter
{
    /// <summary>Adds the middleware before every other part of the pipeline.</summary>
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
    {
        app.UseMiddleware<SecurityHeaders>();
        next(app);
    };
}
