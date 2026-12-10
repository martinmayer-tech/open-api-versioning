using Api.Users;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Tests.Users;

// Covers REQ-003 AC-3 at container level.
public sealed class ContainerTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public void ContainerRegistersOneSeedService()
    {
        var first = factory.Services.GetRequiredService<IUserService>();
        var second = factory.Services.GetRequiredService<IUserService>();

        Assert.IsType<SeedUserService>(first);
        Assert.Same(first, second);
    }
}
