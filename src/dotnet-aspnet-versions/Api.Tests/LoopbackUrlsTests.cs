using System.Net;
using System.Net.Sockets;
using System.Text;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests;

// Covers 0000028 REQ-002 AC-1 and AC-2: the host filter and the server address rule.
public sealed class LoopbackUrlsTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private static IConfiguration Config(params (string Key, string Value)[] pairs) =>
        new ConfigurationBuilder().AddInMemoryCollection(pairs.Select(p => new KeyValuePair<string, string?>(p.Key, p.Value))).Build();

    // Covers 0000028 REQ-002 AC-2: loopback addresses pass.
    [Theory]
    [InlineData("http://127.0.0.1:5000")]
    [InlineData("http://localhost:5000;http://[::1]:5001")]
    [InlineData("http://127.0.0.5:0")]
    [InlineData("127.0.0.1:5000")]
    [InlineData("http://LOCALHOST:5000")]
    public void LoopbackUrlsPass(string urls)
    {
        Assert.Empty(LoopbackUrls.Refused(Config(("urls", urls))));
    }

    // Covers 0000040 REQ-003: an HTTPS Kestrel endpoint on loopback passes.
    [Fact]
    public void LoopbackHttpsEndpointPasses()
    {
        Assert.Empty(LoopbackUrls.Refused(Config(("Kestrel:Endpoints:Https:Url", "https://localhost:5001"))));
    }

    // Covers 0000028 REQ-002 AC-2: an empty configuration keeps the localhost default.
    [Fact]
    public void NoAddressPasses()
    {
        Assert.Empty(LoopbackUrls.Refused(Config()));
    }

    // Covers 0000028 REQ-002 AC-2: every other address fails.
    [Theory]
    [InlineData("urls", "http://0.0.0.0:5055")]
    [InlineData("urls", "http://*:5055")]
    [InlineData("urls", "http://+:5055")]
    [InlineData("urls", "http://[::]:5055")]
    [InlineData("urls", "http://192.168.1.10:5055")]
    [InlineData("urls", "http://127.0.0.1:5000;http://example.com:5001")]
    [InlineData("http_ports", "8080")]
    [InlineData("https_ports", "8443")]
    [InlineData("Kestrel:Endpoints:Http:Url", "http://0.0.0.0:5055")]
    [InlineData("urls", "0.0.0.0:5000")]
    [InlineData("urls", "http://[::1:5000")]
    [InlineData("urls", "http://unix:/tmp/s")]
    [InlineData("Kestrel:Endpoints:Https:Url", "https://0.0.0.0:5001")]
    public void OtherAddressesFail(string key, string value)
    {
        Assert.NotEmpty(LoopbackUrls.Refused(Config((key, value))));
    }

    // Covers 0000028 REQ-002 AC-1: a foreign Host gets a 400, a local one a 200.
    [Theory]
    [InlineData("localhost:5000", HttpStatusCode.OK)]
    [InlineData("127.0.0.1", HttpStatusCode.OK)]
    [InlineData("[::1]:5000", HttpStatusCode.OK)]
    [InlineData("evil.example", HttpStatusCode.BadRequest)]
    public async Task HostFilterAllowsLocalNamesOnly(string host, HttpStatusCode status)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v2/users/1");
        request.Headers.Host = host;

        var response = await factory.CreateClient().SendAsync(request, TestContext.Current.CancellationToken);

        Assert.Equal(status, response.StatusCode);
        Assert.Equal(["nosniff"], response.Headers.GetValues("X-Content-Type-Options"));
    }

    // Covers 0000028 REQ-002 AC-1: an HTTP/1.0 request with no Host gets a 400 on Kestrel.
    [Fact]
    public async Task EmptyHostGetsBadRequest()
    {
        await using var app = AppSetup.Build(["--urls", "http://127.0.0.1:0", "--Logging:LogLevel:Default", "Warning"]);
        await app.StartAsync(TestContext.Current.CancellationToken);
        var address = new Uri(app.Services.GetRequiredService<IServer>().Features.GetRequiredFeature<IServerAddressesFeature>().Addresses.Single());

        using var tcp = new TcpClient();
        await tcp.ConnectAsync(address.Host, address.Port, TestContext.Current.CancellationToken);
        var stream = tcp.GetStream();
        await stream.WriteAsync(Encoding.ASCII.GetBytes("GET /api/v2/users/1 HTTP/1.0\r\n\r\n"), TestContext.Current.CancellationToken);
        using var reader = new StreamReader(stream, Encoding.ASCII);
        var statusLine = await reader.ReadLineAsync(TestContext.Current.CancellationToken);

        Assert.StartsWith("HTTP/1.1 400", statusLine);
    }
}
