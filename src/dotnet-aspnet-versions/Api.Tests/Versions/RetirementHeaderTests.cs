using System.Net;
using Api.Versions;
using Asp.Versioning;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests.Versions;

// Covers 0000014 REQ-001 and REQ-002: the retirement headers and their convention.
public sealed class RetirementHeaderTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private const string Deprecation = "@1796083200";
    private const string Sunset = "Wed, 30 Jun 2027 23:59:59 GMT";

    private static async Task<HttpResponseMessage> Send(HttpClient client, string method, string path) =>
        await client.SendAsync(new HttpRequestMessage(new HttpMethod(method), path), TestContext.Current.CancellationToken);

    private static string? Header(HttpResponseMessage response, string name) =>
        response.Headers.TryGetValues(name, out var values) ? values.Single() : null;

    // Covers REQ-001 AC-1 and AC-2.
    [Theory]
    [InlineData("GET", "/api/v1/users/1", HttpStatusCode.OK)]
    [InlineData("GET", "/api/v1/users/999", HttpStatusCode.NotFound)]
    [InlineData("GET", "/api/v1/users/abc", HttpStatusCode.BadRequest)]
    [InlineData("POST", "/api/v1/users/1", HttpStatusCode.MethodNotAllowed)]
    [InlineData("GET", "/api/v1/nothing", HttpStatusCode.NotFound)]
    [InlineData("GET", "/api/v1.0/users/2", HttpStatusCode.OK)]
    [InlineData("GET", "/API/V1/users/1", HttpStatusCode.OK)]
    public async Task V1ResponsesCarryBothHeaders(string method, string path, HttpStatusCode status)
    {
        var response = await Send(factory.CreateClient(), method, path);

        Assert.Equal(status, response.StatusCode);
        Assert.Equal(Deprecation, Header(response, "Deprecation"));
        Assert.Equal(Sunset, Header(response, "Sunset"));
    }

    // Covers REQ-001 AC-3 and REQ-002 AC-3.
    [Theory]
    [InlineData("/api/v2/users/1")]
    [InlineData("/api/v2/users/999")]
    [InlineData("/api/v9/users/1")]
    [InlineData("/api/v10/users/1")]
    [InlineData("/api/v1x/users/1")]
    [InlineData("/api/v1")]
    [InlineData("/other/v1/users/1")]
    [InlineData("/api/x1/users/1")]
    [InlineData("/api/v/users/1")]
    public async Task OtherPathsCarryNoHeader(string path)
    {
        var response = await Send(factory.CreateClient(), "GET", path);

        Assert.Null(Header(response, "Deprecation"));
        Assert.Null(Header(response, "Sunset"));
    }

    // Covers REQ-001 AC-3: a request with no path value gets no header.
    [Fact]
    public async Task RequestWithNoPathCarriesNoHeader()
    {
        var middleware = new RetirementHeaders(
            _ => Task.CompletedTask,
            factory.Services.GetRequiredService<RetiringVersions>(),
            factory.Services.GetRequiredService<IApiVersionParser>());
        var context = new DefaultHttpContext();
        context.Features.Set<IHttpRequestFeature>(new HttpRequestFeature { Path = null! });
        Assert.Null(context.Request.Path.Value);

        await middleware.InvokeAsync(context);

        Assert.False(context.Response.Headers.ContainsKey("Deprecation"));
        Assert.False(context.Response.Headers.ContainsKey("Sunset"));
    }

    // Covers REQ-002 AC-2: a version namespace with an IVersionRetirement class gets its headers.
    [Fact]
    public async Task ADeclaredVersionGetsItsHeaders()
    {
        var client = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddControllers().AddApplicationPart(typeof(RetirementHeaderTests).Assembly))).CreateClient();

        var v3 = await Send(client, "GET", "/api/v3/users/2");
        var v1 = await Send(client, "GET", "/api/v1/users/2");

        Assert.Equal(HttpStatusCode.OK, v3.StatusCode);
        Assert.Equal("@1893456000", Header(v3, "Deprecation"));
        Assert.Equal("Wed, 01 Jan 2031 00:00:00 GMT", Header(v3, "Sunset"));
        Assert.Equal(Deprecation, Header(v1, "Deprecation"));
    }

    // Covers REQ-002: the shipped versions declare only v1 as retiring.
    [Fact]
    public void TheRealVersionsDeclareOnlyV1()
    {
        var retiring = factory.Services.GetRequiredService<RetiringVersions>();

        Assert.Equal([1], retiring.All.Keys.Select(version => version.MajorVersion ?? 0));
        Assert.Equal((Deprecation, Sunset), retiring.All.Values.Single().Headers());
    }
}
