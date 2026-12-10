package apiversions.versions.v2;

import apiversions.users.User;

/** The v2 representation: separate {@code givenName} and {@code familyName} fields. */
public record UserV2(int id, String givenName, String familyName) {

    /** Copies the name parts as they are. */
    public static UserV2 from(User user) {
        return new UserV2(user.id(), user.givenName(), user.familyName());
    }
}
