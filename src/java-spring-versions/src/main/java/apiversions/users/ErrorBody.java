package apiversions.users;

/** The shared error body: {@code {"error": {"code": ..., "message": ...}}}. */
public record ErrorBody(Detail error) {

    /** The code and message inside an error body. */
    public record Detail(String code, String message) {}

    /** The 404 body for an id with no user. */
    public static ErrorBody notFound(int id) {
        return new ErrorBody(new Detail("USER_NOT_FOUND", "No user has id " + id + "."));
    }

    /** The 400 body for an id that is not an integer. */
    public static ErrorBody invalidId(String raw) {
        return new ErrorBody(new Detail("INVALID_ID", "The id \"" + raw + "\" is not an integer."));
    }
}
