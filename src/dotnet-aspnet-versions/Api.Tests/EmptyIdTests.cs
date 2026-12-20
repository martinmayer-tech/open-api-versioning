using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Api.Tests;

// Covers 0000040 REQ-004 AC-2: an empty id keeps the routing 404 (ADR-0043, NET-04).
public sealed class EmptyIdTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Theory]
    [InlineData("/api/v1/users/")]
    [InlineData("/api/v2/users/")]
    public async Task EmptyIdReturns404(string path)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, path);
        request.Headers.Host = "localhost";

        var response = await factory.CreateClient().SendAsync(request, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
