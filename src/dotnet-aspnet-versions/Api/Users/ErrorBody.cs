namespace Api.Users;

/// <summary>The shared error body: <c>{"error": {"code": ..., "message": ...}}</c>.</summary>
public sealed record ErrorBody(ErrorDetail Error)
{
    /// <summary>The 404 body for an id with no user.</summary>
    public static ErrorBody NotFound(int id) => new(new ErrorDetail("USER_NOT_FOUND", $"No user has id {id}."));

    /// <summary>The 400 body for an id that is not an integer.</summary>
    public static ErrorBody InvalidId(string raw) => new(new ErrorDetail("INVALID_ID", $"The id \"{raw}\" is not an integer."));
}

/// <summary>The code and message inside an error body.</summary>
public sealed record ErrorDetail(string Code, string Message);
