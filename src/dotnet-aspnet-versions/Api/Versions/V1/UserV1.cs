using Api.Users;

namespace Api.Versions.V1;

/// <summary>The v1 representation: one <c>name</c> field.</summary>
public sealed record UserV1(int Id, string Name)
{
    /// <summary>Joins the given and family names.</summary>
    public static UserV1 From(User user) => new(user.Id, $"{user.GivenName} {user.FamilyName}");
}
