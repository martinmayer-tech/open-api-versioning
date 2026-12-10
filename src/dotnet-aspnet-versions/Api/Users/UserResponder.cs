using Microsoft.AspNetCore.Mvc;

namespace Api.Users;

/// <summary>The shared lookup every version controller calls. A version supplies only its render step.</summary>
public static class UserResponder
{
    /// <summary>Parses the raw id, finds the user, and renders it, or returns the shared error body.</summary>
    public static IActionResult Respond(string rawId, IUserService users, Func<User, object> render)
    {
        if (!UserId.TryParse(rawId, out var id))
        {
            return new BadRequestObjectResult(ErrorBody.InvalidId(rawId));
        }

        var user = users.Find(id);
        return user is null ? new NotFoundObjectResult(ErrorBody.NotFound(id)) : new OkObjectResult(render(user));
    }
}
