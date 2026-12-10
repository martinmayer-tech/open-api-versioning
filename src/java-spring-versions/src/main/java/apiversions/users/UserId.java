package apiversions.users;

import java.util.OptionalInt;
import java.util.regex.Pattern;

/** Parses the id path segment. Only 1 to 9 ASCII digits pass, so the value fits an int. */
public final class UserId {

    private static final Pattern DIGITS = Pattern.compile("[0-9]{1,9}");

    private UserId() {}

    /** Returns the id when the raw value holds 1 to 9 ASCII digits, or empty. */
    public static OptionalInt parse(String raw) {
        return DIGITS.matcher(raw).matches() ? OptionalInt.of(Integer.parseInt(raw)) : OptionalInt.empty();
    }
}
