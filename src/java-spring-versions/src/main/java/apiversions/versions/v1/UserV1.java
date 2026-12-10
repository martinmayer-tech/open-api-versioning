package apiversions.versions.v1;

import apiversions.users.User;

/** The v1 representation: one {@code name} field. */
public record UserV1(int id, String name) {

    /** Joins the given and family names. */
    public static UserV1 from(User user) {
        return new UserV1(user.id(), user.givenName() + " " + user.familyName());
    }
}
