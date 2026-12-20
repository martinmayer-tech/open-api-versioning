package apiversions.users;

import java.nio.charset.StandardCharsets;

/** The shared error body: {@code {"error": {"code": ..., "message": ...}}}. */
public record ErrorBody(Detail error) {

    /** The most UTF-8 bytes of a rejected id that an {@code INVALID_ID} message quotes (ADR-0035). */
    static final int ECHO_CAP = 64;

    /** The code and message inside an error body. */
    public record Detail(String code, String message) {}

    /** The 404 body for an id with no user. */
    public static ErrorBody notFound(int id) {
        return new ErrorBody(new Detail("USER_NOT_FOUND", "No user has id " + id + "."));
    }

    /** The 400 body for an id that is not an integer. It quotes at most {@link #ECHO_CAP} bytes of the id. */
    public static ErrorBody invalidId(String raw) {
        return new ErrorBody(new Detail("INVALID_ID", "The id \"" + echo(raw) + "\" is not an integer."));
    }

    /** The id cut to whole characters within {@link #ECHO_CAP} UTF-8 bytes, then {@code ...} when cut. */
    static String echo(String raw) {
        if (raw.getBytes(StandardCharsets.UTF_8).length <= ECHO_CAP) {
            return raw;
        }
        // The whole id exceeds the cap, so the loop always stops before the end of the id.
        var end = 0;
        for (var bytes = utf8Size(raw, end); bytes <= ECHO_CAP; bytes += utf8Size(raw, end)) {
            end = raw.offsetByCodePoints(end, 1);
        }
        return raw.substring(0, end) + "...";
    }

    /** The UTF-8 size of the character that starts at {@code index}. */
    private static int utf8Size(String raw, int index) {
        return raw.substring(index, raw.offsetByCodePoints(index, 1)).getBytes(StandardCharsets.UTF_8).length;
    }
}
