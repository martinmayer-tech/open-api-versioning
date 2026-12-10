using System.Net;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Api.Tests.Versions;

public sealed class V1Tests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    // Covers REQ-001 AC-1.
    [Fact]
    public async Task KnownUserHasTheV1Shape()
    {
        var response = await _client.GetAsync("/api/v1/users/1", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":1,"name":"Ada Lovelace"}"""), await ReadJson(response)));
    }

    // Covers REQ-001 AC-2.
    [Fact]
    public async Task UnknownUserReturnsTheErrorBody()
    {
        var response = await _client.GetAsync("/api/v1/users/999", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}"""),
            await ReadJson(response)));
    }

    // Covers REQ-001 AC-3.
    [Fact]
    public async Task NonIntegerIdReturns400()
    {
        var response = await _client.GetAsync("/api/v1/users/abc", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}"""),
            await ReadJson(response)));
    }

    // Covers risk R-001: the parser reads v1.0 as version 1.
    [Fact]
    public async Task VersionAliasServesV1()
    {
        var response = await _client.GetAsync("/api/v1.0/users/2", TestContext.Current.CancellationToken);

        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"id":2,"name":"Alan Turing"}"""), await ReadJson(response)));
    }

    private static async Task<JsonNode?> ReadJson(HttpResponseMessage response) =>
        JsonNode.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
}
