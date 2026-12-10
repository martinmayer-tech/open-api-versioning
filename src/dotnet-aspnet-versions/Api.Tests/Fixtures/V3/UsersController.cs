using Api.Users;
using Microsoft.AspNetCore.Mvc;

// A third version that lives outside the Api project. Only ConventionTests loads it.
namespace Api.Versions.V3;

/// <summary>A probe version: the namespace segment <c>V3</c> alone gives it version 3.</summary>
[ApiController]
[Route("api/v{version:apiVersion}/users")]
public sealed class UsersController(IUserService users) : ControllerBase
{
    /// <summary>Returns the user in a probe shape.</summary>
    [HttpGet("{id}")]
    public IActionResult Get(string id) => UserResponder.Respond(id, users, user => new { user.Id, version = 3 });
}
