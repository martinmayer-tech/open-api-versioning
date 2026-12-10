namespace Api.Users;

/// <summary>A user as the domain holds it. Each version renders its own shape.</summary>
public sealed record User(int Id, string GivenName, string FamilyName);
