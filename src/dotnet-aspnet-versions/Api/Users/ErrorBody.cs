using System.Text;

namespace Api.Users;

/// <summary>The shared error body: <c>{"error": {"code": ..., "message": ...}}</c>.</summary>
public sealed record ErrorBody(ErrorDetail Error)
{
    /// <summary>The most UTF-8 bytes of the raw id that a 400 message quotes (ADR-0029).</summary>
    public const int EchoCap = 64;

    /// <summary>The 404 body for an id with no user.</summary>
    public static ErrorBody NotFound(int id) => new(new ErrorDetail("USER_NOT_FOUND", $"No user has id {id}."));

    /// <summary>The 400 body for an id that is not an integer.</summary>
    public static ErrorBody InvalidId(string raw) => new(new ErrorDetail("INVALID_ID", $"The id \"{Echo(raw)}\" is not an integer."));

    /// <summary>Quotes at most <see cref="EchoCap"/> UTF-8 bytes of the id, in whole characters, then "...".</summary>
    public static string Echo(string raw)
    {
        if (Encoding.UTF8.GetByteCount(raw) <= EchoCap)
        {
            return raw;
        }

        var kept = new StringBuilder();
        var bytes = 0;
        foreach (var rune in raw.EnumerateRunes())
        {
            bytes += rune.Utf8SequenceLength;
            if (bytes > EchoCap)
            {
                break;
            }

            kept.Append(rune.ToString());
        }

        return kept.Append("...").ToString();
    }
}

/// <summary>The code and message inside an error body.</summary>
public sealed record ErrorDetail(string Code, string Message);
