package apiversions.users;

import java.util.Optional;

/** Reads users. Every version controller depends on this interface only. */
public interface UserService {

    /** Returns the user with this id, or empty when none exists. */
    Optional<User> find(int id);
}
