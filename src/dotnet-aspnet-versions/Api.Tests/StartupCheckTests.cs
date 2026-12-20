using Api.Tests.Fixtures.Startup;
using Api.Versions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests;

// Covers 0000040 REQ-001: start-up resolves the retirements and checks each version namespace.
public sealed class StartupCheckTests
{
    private static async Task<string> StartWith(params Type[] types)
    {
        await using var root = new WebApplicationFactory<Program>();
        await using var factory = root.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddControllers().ConfigureApplicationPartManager(manager => manager.ApplicationParts.Add(new PlantedPart(types)))));
        var error = Assert.ThrowsAny<Exception>(() => factory.Services);
        var messages = new List<string>();
        for (var e = error; e is not null; e = e.InnerException)
        {
            messages.Add($"{e.GetType().Name}: {e.Message}");
        }

        return string.Join(" | ", messages);
    }

    // Covers AC-1: two retirements for one version stop the start and name both types.
    [Fact]
    public async Task DuplicateRetirementStopsTheStart()
    {
        var message = await StartWith(
            PlantedTypes.Make("Api.Versions.V5.FirstRetirement", typeof(GoodRetirement)),
            PlantedTypes.Make("Api.Versions.V5.SecondRetirement", typeof(GoodRetirement)));

        Assert.Contains("InvalidOperationException", message);
        Assert.Contains("Api.Versions.V5.FirstRetirement", message);
        Assert.Contains("Api.Versions.V5.SecondRetirement", message);
    }

    // Covers AC-2: a controller in Api.Versions.V01 stops the start and names the namespace.
    [Fact]
    public async Task BadVersionNamespaceStopsTheStart()
    {
        var message = await StartWith(PlantedTypes.Make("Api.Versions.V01.UsersController", typeof(ControllerBase)));

        Assert.Contains("InvalidOperationException", message);
        Assert.Contains("Api.Versions.V01", message);
    }

    // Covers AC-1: a retirement that cannot build stops the start.
    [Fact]
    public async Task BrokenRetirementStopsTheStart()
    {
        var message = await StartWith(PlantedTypes.Make("Api.Versions.V6.VersionRetirement", typeof(ThrowingRetirement)));

        Assert.Contains("Api.Versions.V6.VersionRetirement", message);
    }

    [Fact]
    public void DuplicateRetirementNamesBothTypes()
    {
        var first = PlantedTypes.Make("Api.Versions.V5.FirstRetirement", typeof(GoodRetirement));
        var second = PlantedTypes.Make("Api.Versions.V5.SecondRetirement", typeof(GoodRetirement));

        var error = Assert.Throws<InvalidOperationException>(() => RetiringVersions.Find([first, second]));

        Assert.Contains("Api.Versions.V5.FirstRetirement", error.Message);
        Assert.Contains("Api.Versions.V5.SecondRetirement", error.Message);
    }

    [Theory]
    [InlineData(typeof(ThrowingRetirement), true)]
    [InlineData(typeof(BackwardRetirement), true)]
    [InlineData(typeof(NullRetirement), true)]
    [InlineData(typeof(GoodRetirement), false)]
    public void BadRetirementFailsWithItsName(Type parent, bool parameterless)
    {
        var type = PlantedTypes.Make("Api.Versions.V8.VersionRetirement", parent, parameterless);

        var error = Assert.Throws<InvalidOperationException>(() => RetiringVersions.Find([type]));

        Assert.Contains("Api.Versions.V8.VersionRetirement", error.Message);
    }

    [Theory]
    [InlineData("Api.Versions.V01.VersionRetirement")]
    [InlineData("Api.Versions.V0.VersionRetirement")]
    [InlineData("Api.Versions.VersionRetirement")]
    [InlineData("Api.Versions.V99999999999.VersionRetirement")]
    [InlineData("Elsewhere.VersionRetirement")]
    [InlineData("VersionRetirement")]
    public void RetirementOutsideAVersionNamespaceFails(string fullName)
    {
        var type = PlantedTypes.Make(fullName, typeof(GoodRetirement));

        var error = Assert.Throws<InvalidOperationException>(() => RetiringVersions.Find([type]));

        Assert.Contains(fullName, error.Message);
    }

    [Fact]
    public void ValidRetirementsKeyByVersion()
    {
        var found = RetiringVersions.Find([
            PlantedTypes.Make("Api.Versions.V12.VersionRetirement", typeof(GoodRetirement)),
            typeof(GoodRetirement),
            typeof(IVersionRetirement),
            typeof(string),
        ]);

        Assert.Equal([12], found.Keys.Select(version => version.MajorVersion ?? 0));
    }

    [Theory]
    [InlineData("Api.Versions.V01.UsersController", "Api.Versions.V01")]
    [InlineData("Api.Versions.V0.UsersController", "Api.Versions.V0")]
    [InlineData("Api.Versions.V1.Admin.UsersController", "Api.Versions.V1.Admin")]
    [InlineData("Api.Versions.Shared.UsersController", "Api.Versions.Shared")]
    [InlineData("Api.Versions.v2.UsersController", "Api.Versions.v2")]
    [InlineData("Api.Versions.UsersController", "Api.Versions")]
    [InlineData("Api.Other.V3.UsersController", "Api.Other.V3")]
    [InlineData("Api.Other.v4.UsersController", "Api.Other.v4")]
    public void BadControllerNamespaceFailsWithItsName(string fullName, string ns)
    {
        var type = PlantedTypes.Make(fullName, typeof(ControllerBase));

        var error = Assert.Throws<InvalidOperationException>(() => AppSetup.CheckVersionNamespaces([type]));

        Assert.Contains(ns, error.Message);
    }

    [Theory]
    [InlineData("Api.Versions.V1.UsersController")]
    [InlineData("Api.Versions.V10.UsersController")]
    [InlineData("Api.Other.UsersController")]
    [InlineData("Api.Other.Vault.UsersController")]
    [InlineData("UsersController")]
    public void GoodControllerNamespacePasses(string fullName)
    {
        AppSetup.CheckVersionNamespaces([PlantedTypes.Make(fullName, typeof(ControllerBase)), typeof(Api.Versions.V3.UsersController)]);
    }
}
