using Api.Users;

namespace Api.Versions.V2;

/// <summary>The v2 representation: separate <c>givenName</c> and <c>familyName</c> fields.</summary>
public sealed record UserV2(int Id, string GivenName, string FamilyName)
{
    /// <summary>Copies the name parts as they are.</summary>
    public static UserV2 From(User user) => new(user.Id, user.GivenName, user.FamilyName);
}
