using System.Net;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.HostFiltering;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Api.Tests;

// Covers 0000040 REQ-002: a foreign host gets a JSON 400 from a read-only allowlist.
public sealed class HostRuleTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private const string Refusal = """{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}""";

    private async Task<HttpResponseMessage> Get(string host)
    {
        var request = new HttpRequestMessage(HttpMethod.Get, "/api/v2/users/1");
        request.Headers.Host = host;
        return await factory.CreateClient().SendAsync(request, TestContext.Current.CancellationToken);
    }

    // Covers AC-1.
    [Theory]
    [InlineData("evil.example")]
    [InlineData("localhost.evil.example")]
    [InlineData("127.0.0.2:5000")]
    public async Task ForeignHostGetsTheJsonRefusal(string host)
    {
        var response = await Get(host);
        var text = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(["nosniff"], response.Headers.GetValues("X-Content-Type-Options"));
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(Refusal), JsonNode.Parse(text)), text);
    }

    // Covers AC-2.
    [Theory]
    [InlineData("localhost:5000")]
    [InlineData("LocalHost")]
    [InlineData("127.0.0.1:8080")]
    [InlineData("[::1]:65535")]
    public async Task LoopbackHostIsServed(string host)
    {
        var response = await Get(host);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("localhost", true)]
    [InlineData("LOCALHOST:1", true)]
    [InlineData("127.0.0.1", true)]
    [InlineData("[::1]", true)]
    [InlineData("[::1]:80", true)]
    [InlineData("localhost:65535", true)]
    [InlineData(null, false)]
    [InlineData("", false)]
    [InlineData("evil.example", false)]
    [InlineData("localhost:0", false)]
    [InlineData("localhost:65536", false)]
    [InlineData("localhost:123456", false)]
    [InlineData("localhost:", false)]
    [InlineData("localhost:8o", false)]
    [InlineData("localhost:80:80", false)]
    [InlineData("[::1", false)]
    [InlineData("[::1]80", false)]
    [InlineData("[::2]", false)]
    [InlineData("::1", false)]
    public void IsAllowedChecksNameAndPort(string? host, bool allowed)
    {
        Assert.Equal(allowed, LoopbackHostRule.IsAllowed(host));
    }

    // Covers AC-3.
    [Fact]
    public void AllowlistAllowsNoWrite()
    {
        var hosts = LoopbackUrls.AllowedHosts;

        Assert.Equal(["localhost", "127.0.0.1", "[::1]"], hosts);
        Assert.False(hosts is string[]);
        Assert.False(hosts is List<string>);
        var list = Assert.IsAssignableFrom<IList<string>>(hosts);
        Assert.True(list.IsReadOnly);
        Assert.Throws<NotSupportedException>(() => list[0] = "evil.example");
        Assert.Throws<NotSupportedException>(() => list.Add("evil.example"));
    }

    // Covers the functional rule: the framework filter gets a copy and sends no failure page.
    [Fact]
    public void FrameworkFilterGetsACopy()
    {
        var options = factory.Services.GetRequiredService<IOptions<HostFilteringOptions>>().Value;

        Assert.Equal(LoopbackUrls.AllowedHosts, options.AllowedHosts);
        Assert.NotSame(LoopbackUrls.AllowedHosts, options.AllowedHosts);
        Assert.False(options.IncludeFailureMessage);
        Assert.False(options.AllowEmptyHosts);
    }
}
