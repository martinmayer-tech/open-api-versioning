using System.Diagnostics;
using System.Net;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests.System;

// Runs the real app on Kestrel over TCP, with no test server in between.
public sealed class LiveServerTests : IAsyncLifetime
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

    // Covers REQ-001 AC-1, REQ-001 AC-2, REQ-001 AC-3, REQ-002 AC-1, REQ-002 AC-2, REQ-002 AC-3, and REQ-003 AC-2 over TCP.
    [Theory]
    [InlineData("/api/v1/users/1", HttpStatusCode.OK, """{"id":1,"name":"Ada Lovelace"}""")]
    [InlineData("/api/v2/users/1", HttpStatusCode.OK, """{"id":1,"givenName":"Ada","familyName":"Lovelace"}""")]
    [InlineData("/api/v1/users/999", HttpStatusCode.NotFound, """{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}""")]
    [InlineData("/api/v2/users/999", HttpStatusCode.NotFound, """{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}""")]
    [InlineData("/api/v1/users/abc", HttpStatusCode.BadRequest, """{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}""")]
    [InlineData("/api/v2/users/abc", HttpStatusCode.BadRequest, """{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}""")]
    [InlineData("/api/v9/users/1", HttpStatusCode.NotFound, "")]
    public async Task ServesTheContract(string path, HttpStatusCode status, string body)
    {
        var response = await _client!.GetAsync(path, TestContext.Current.CancellationToken);
        var text = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);

        Assert.Equal(status, response.StatusCode);
        if (body.Length == 0)
        {
            Assert.Empty(text);
        }
        else
        {
            Assert.True(global::System.Text.Json.Nodes.JsonNode.DeepEquals(
                global::System.Text.Json.Nodes.JsonNode.Parse(body),
                global::System.Text.Json.Nodes.JsonNode.Parse(text)), text);
        }
    }

    // Covers NFR-001: p95 under 50 ms over 100 sequential requests.
    [Fact]
    public async Task P95LatencyIsUnder50Milliseconds()
    {
        await _client!.GetAsync("/api/v2/users/1", TestContext.Current.CancellationToken);
        var samples = new List<double>();
        for (var i = 0; i < 100; i++)
        {
            var timer = Stopwatch.StartNew();
            using var response = await _client.GetAsync($"/api/v{(i % 2) + 1}/users/1", TestContext.Current.CancellationToken);
            timer.Stop();
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            samples.Add(timer.Elapsed.TotalMilliseconds);
        }

        samples.Sort();
        var p95 = samples[94];
        TestContext.Current.SendDiagnosticMessage($"p95 {p95:F2} ms");
        Assert.True(p95 < 50, $"p95 {p95:F2} ms");
    }

    // Covers 0000014 REQ-001 over TCP: v1 carries both headers, v2 carries neither.
    [Fact]
    public async Task RetirementHeadersOverTcp()
    {
        var v1 = await _client!.GetAsync("/api/v1/users/999", TestContext.Current.CancellationToken);
        var v2 = await _client.GetAsync("/api/v2/users/1", TestContext.Current.CancellationToken);

        Assert.Equal("@1796083200", v1.Headers.GetValues("Deprecation").Single());
        Assert.Equal("Wed, 30 Jun 2027 23:59:59 GMT", v1.Headers.GetValues("Sunset").Single());
        Assert.False(v2.Headers.Contains("Deprecation"));
        Assert.False(v2.Headers.Contains("Sunset"));
    }
}
