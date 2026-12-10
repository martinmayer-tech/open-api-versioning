using Api.Users;
using Microsoft.AspNetCore.Mvc;

namespace Api.Versions.V2;

/// <summary>Version 2 users. The namespace segment <c>V2</c> gives it version 2.</summary>
[ApiController]
[Route("api/v{version:apiVersion}/users")]
public sealed class UsersController(IUserService users) : ControllerBase
{
    /// <summary>Returns the user in the v2 shape.</summary>
    [HttpGet("{id}")]
    public IActionResult Get(string id) => UserResponder.Respond(id, users, UserV2.From);
}
