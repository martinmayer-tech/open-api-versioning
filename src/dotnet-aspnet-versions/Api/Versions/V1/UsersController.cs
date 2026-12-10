using Api.Users;
using Microsoft.AspNetCore.Mvc;

namespace Api.Versions.V1;

/// <summary>Version 1 users. The namespace segment <c>V1</c> gives it version 1.</summary>
[ApiController]
[Route("api/v{version:apiVersion}/users")]
public sealed class UsersController(IUserService users) : ControllerBase
{
    /// <summary>Returns the user in the v1 shape.</summary>
    [HttpGet("{id}")]
    public IActionResult Get(string id) => UserResponder.Respond(id, users, UserV1.From);
}
