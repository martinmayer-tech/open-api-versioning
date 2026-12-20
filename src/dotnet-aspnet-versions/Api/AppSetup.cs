using Api.Users;
using Api.Versions;
using Asp.Versioning;
using Asp.Versioning.Conventions;
using Microsoft.AspNetCore.HostFiltering;
using Microsoft.AspNetCore.Mvc.ApplicationParts;
using Microsoft.AspNetCore.Mvc.Controllers;

namespace Api;

/// <summary>Builds the app: one shared service, and controllers versioned by namespace.</summary>
public static class AppSetup
{
    /// <summary>Creates the app with its services and routes in place.</summary>
    public static WebApplication Build(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        builder.WebHost.ConfigureKestrel(options => options.AddServerHeader = false);

        // Index 0 makes the filter outermost, ahead of the default host filter.
        builder.Services.Insert(0, ServiceDescriptor.Singleton<IStartupFilter, SecurityHeadersStartupFilter>());
        builder.Services.PostConfigure<HostFilteringOptions>(options =>
        {
            options.AllowedHosts = [.. LoopbackUrls.AllowedHosts];
            options.AllowEmptyHosts = false;
            options.IncludeFailureMessage = false;
        });
        AddServices(builder.Services);

        var app = builder.Build();
        CheckVersionNamespaces(ControllersOf(app.Services.GetRequiredService<ApplicationPartManager>()));
        // Resolving once now makes a bad retirement stop the start (ADR-0043).
        app.Services.GetRequiredService<RetiringVersions>();
        app.UseMiddleware<RetirementHeaders>();
        app.MapControllers();
        return app;
    }

    /// <summary>Registers the user service, the retiring versions, and the namespace versioning convention.</summary>
    public static void AddServices(IServiceCollection services)
    {
        services.AddSingleton<IUserService, SeedUserService>();
        services.AddSingleton<RetiringVersions>();
        services.AddControllers().AddApplicationPart(typeof(AppSetup).Assembly);
        services
            .AddApiVersioning(options => options.ApiVersionReader = new UrlSegmentApiVersionReader())
            .AddMvc(options => options.Conventions.Add(new VersionByNamespaceConvention()));
    }

    /// <summary>
    /// Throws when a controller sits in <c>Api.Versions</c>, below it, or in any namespace with a version-like segment,
    /// and its namespace is not <c>Api.Versions.V</c>, then 1 to 9, then digits (ADR-0040, ADR-0043).
    /// </summary>
    public static void CheckVersionNamespaces(IEnumerable<Type> controllers)
    {
        foreach (var type in controllers)
        {
            var ns = type.Namespace ?? string.Empty;
            var claimsVersion = ns == "Api.Versions"
                || ns.StartsWith("Api.Versions.", StringComparison.Ordinal)
                || ns.Split('.').Any(segment => segment.Length > 1 && (segment[0] == 'V' || segment[0] == 'v') && char.IsAsciiDigit(segment[1]));
            if (claimsVersion && RetiringVersions.VersionOf(ns) is null)
            {
                throw new InvalidOperationException($"The controller namespace {ns} must be Api.Versions.V, then 1 to 9, then digits (ADR-0040).");
            }
        }
    }

    private static IEnumerable<Type> ControllersOf(ApplicationPartManager parts)
    {
        var feature = new ControllerFeature();
        parts.PopulateFeature(feature);
        return feature.Controllers.Select(type => type.AsType());
    }
}
