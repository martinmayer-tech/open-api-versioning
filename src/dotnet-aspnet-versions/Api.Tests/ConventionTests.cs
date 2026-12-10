using System.Net;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Api.Users;
using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests;

public sealed partial class ConventionTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    // Covers REQ-003 AC-1: a controller in namespace Api.Versions.V3 mounts itself.
    [Fact]
    public async Task NewVersionNamespaceMountsItself()
    {
        var client = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddControllers().AddApplicationPart(typeof(ConventionTests).Assembly))).CreateClient();

        var response = await client.GetAsync("/api/v3/users/2", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":2,"version":3}"""), await ReadJson(response)));
    }

    // Covers REQ-003 AC-2.
    [Theory]
    [InlineData("/api/v9/users/1")]
    [InlineData("/api/v3/users/1")]
    public async Task UnknownVersionReturns404(string path)
    {
        var response = await factory.CreateClient().GetAsync(path, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // Covers REQ-003 AC-3.
    [Fact]
    public async Task OneServiceSwapChangesEveryVersion()
    {
        var client = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddSingleton<IUserService>(new FakeUsers()))).CreateClient();

        var v1 = await ReadJson(await client.GetAsync("/api/v1/users/1", TestContext.Current.CancellationToken));
        var v2 = await ReadJson(await client.GetAsync("/api/v2/users/1", TestContext.Current.CancellationToken));

        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":1,"name":"Grace Hopper"}"""), v1));
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":1,"givenName":"Grace","familyName":"Hopper"}"""), v2));
    }

    // Covers risk R-002: every controller under Api.Versions carries the one version its namespace names.
    [Fact]
    public void EveryVersionControllerCarriesItsNamespaceVersion()
    {
        var actions = factory.Services.GetRequiredService<IActionDescriptorCollectionProvider>()
            .ActionDescriptors.Items.OfType<ControllerActionDescriptor>()
            .Where(action => action.ControllerTypeInfo.Namespace!.StartsWith("Api.Versions.", StringComparison.Ordinal))
            .ToList();

        Assert.Equal(2, actions.Count);
        foreach (var action in actions)
        {
            var segment = VersionSegment().Match(action.ControllerTypeInfo.Namespace!);
            Assert.True(segment.Success, action.ControllerTypeInfo.FullName);

            var declared = action.ApiVersionMetadata.Map(ApiVersionMapping.Explicit | ApiVersionMapping.Implicit).DeclaredApiVersions;
            Assert.Equal([new ApiVersion(int.Parse(segment.Groups[1].Value, null), 0)], declared);
        }
    }

    [GeneratedRegex(@"^Api\.Versions\.V([0-9]+)$")]
    private static partial Regex VersionSegment();

    private static async Task<JsonNode?> ReadJson(HttpResponseMessage response) =>
        JsonNode.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));

    private sealed class FakeUsers : IUserService
    {
        public User? Find(int id) => id == 1 ? new User(1, "Grace", "Hopper") : null;
    }
}
