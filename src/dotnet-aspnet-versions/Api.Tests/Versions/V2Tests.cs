using System.Net;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Api.Tests.Versions;

public sealed class V2Tests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    // Covers REQ-002 AC-1.
    [Fact]
    public async Task KnownUserHasTheV2Shape()
    {
        var response = await _client.GetAsync("/api/v2/users/1", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":1,"givenName":"Ada","familyName":"Lovelace"}"""), await ReadJson(response)));
    }

    // Covers REQ-002 AC-2.
    [Fact]
    public async Task UnknownUserReturnsTheErrorBody()
    {
        var response = await _client.GetAsync("/api/v2/users/999", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}"""),
            await ReadJson(response)));
    }

    // Covers REQ-002 AC-3.
    [Fact]
    public async Task NonIntegerIdReturns400()
    {
        var response = await _client.GetAsync("/api/v2/users/abc", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}"""),
            await ReadJson(response)));
    }

    private static async Task<JsonNode?> ReadJson(HttpResponseMessage response) =>
        JsonNode.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
}
