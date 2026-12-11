using System.Net;
using Api.Users;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests;

// Covers 0000028 REQ-001: nosniff, no Server header, and the echo cap, on Kestrel.
public sealed class HardeningTests : IAsyncLifetime
{
    private WebApplication? _app;
    private HttpClient? _client;

    public async ValueTask InitializeAsync()
    {
        _app = AppSetup.Build(["--urls", "http://127.0.0.1:0", "--Logging:LogLevel:Default", "Warning"]);
        await _app.StartAsync(TestContext.Current.CancellationToken);
        var address = _app.Services.GetRequiredService<IServer>().Features.GetRequiredFeature<IServerAddressesFeature>().Addresses.Single();
        _client = new HttpClient { BaseAddress = new Uri(address) };
    }

    public async ValueTask DisposeAsync()
    {
        _client?.Dispose();
        if (_app is not null)
        {
            await _app.DisposeAsync();
        }
    }

    // Covers 0000028 REQ-001 AC-1.
    [Theory]
    [InlineData("/api/v1/users/1", HttpStatusCode.OK)]
    [InlineData("/api/v2/users/abc", HttpStatusCode.BadRequest)]
    [InlineData("/api/v1/users/999", HttpStatusCode.NotFound)]
    [InlineData("/api/v9/users/1", HttpStatusCode.NotFound)]
    public async Task EveryResponseCarriesNosniffAndNoServer(string path, HttpStatusCode status)
    {
        var response = await _client!.GetAsync(path, TestContext.Current.CancellationToken);

        Assert.Equal(status, response.StatusCode);
        Assert.Equal(["nosniff"], response.Headers.GetValues("X-Content-Type-Options"));
        Assert.Empty(response.Headers.Server);
    }

    // Covers 0000028 REQ-001 AC-2.
    [Fact]
    public async Task LongIdEchoIsCapped()
    {
        var response = await _client!.GetAsync("/api/v1/users/" + new string('a', 200), TestContext.Current.CancellationToken);
        var text = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var message = (string?)global::System.Text.Json.Nodes.JsonNode.Parse(text)?["error"]?["message"];
        Assert.Equal("The id \"" + new string('a', 64) + "...\" is not an integer.", message);
    }

    // Covers 0000028 REQ-001 AC-2 and AC-3.
    [Fact]
    public void EchoCapKeepsWholeCharacters()
    {
        Assert.Equal("The id \"abc\" is not an integer.", ErrorBody.InvalidId("abc").Error.Message);
        Assert.Equal(
            "The id \"" + new string('a', 63) + "...\" is not an integer.",
            ErrorBody.InvalidId(new string('a', 63) + new string('é', 10)).Error.Message);
        Assert.Equal(new string('b', 64), ErrorBody.Echo(new string('b', 64)));
    }
}
