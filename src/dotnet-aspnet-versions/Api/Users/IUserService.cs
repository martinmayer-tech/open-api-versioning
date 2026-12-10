namespace Api.Users;

/// <summary>Reads users. Every version controller depends on this interface only.</summary>
public interface IUserService
{
    /// <summary>Returns the user with this id, or null when none exists.</summary>
    User? Find(int id);
}
