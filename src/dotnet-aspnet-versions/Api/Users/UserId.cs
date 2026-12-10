using System.Text.RegularExpressions;

namespace Api.Users;

/// <summary>Parses the id path segment. Only 1 to 9 ASCII digits pass, so the value fits an int.</summary>
public static partial class UserId
{
    /// <summary>Returns true and the id when the raw value holds 1 to 9 ASCII digits.</summary>
    public static bool TryParse(string raw, out int id)
    {
        id = 0;
        return Digits().IsMatch(raw) && int.TryParse(raw, out id);
    }

    [GeneratedRegex(@"^[0-9]{1,9}\z")]
    private static partial Regex Digits();
}
