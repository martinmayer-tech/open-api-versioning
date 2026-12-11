using Api.Users;
using Api.Versions;
using Asp.Versioning;
using Asp.Versioning.Conventions;

namespace Api;

/// <summary>Builds the app: one shared service, and controllers versioned by namespace.</summary>
public static class AppSetup
{
    /// <summary>Creates the app with its services and routes in place.</summary>
    public static WebApplication Build(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        builder.WebHost.ConfigureKestrel(options => options.AddServerHeader = false);
        AddServices(builder.Services);

        var app = builder.Build();
        app.UseMiddleware<SecurityHeaders>();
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
}
