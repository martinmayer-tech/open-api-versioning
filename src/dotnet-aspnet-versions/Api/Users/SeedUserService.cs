namespace Api.Users;

/// <summary>The in-memory seed that this component owns (ADR-0013).</summary>
public sealed class SeedUserService : IUserService
{
    private static readonly Dictionary<int, User> Seed = new()
    {
        [1] = new User(1, "Ada", "Lovelace"),
        [2] = new User(2, "Alan", "Turing"),
    };

    /// <inheritdoc />
    public User? Find(int id) => Seed.GetValueOrDefault(id);
}
