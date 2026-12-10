package apiversions.versions.v2;

import apiversions.users.UserResponder;
import apiversions.users.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Version 2 users. The package segment {@code v2} gives it the prefix {@code /api/v2} and version 2. */
@RestController
@RequestMapping("/users")
public class UsersController {

    private final UserService users;

    public UsersController(UserService users) {
        this.users = users;
    }

    /** Returns the user in the v2 shape. */
    @GetMapping("/{id}")
    public ResponseEntity<Object> get(@PathVariable String id) {
        return UserResponder.respond(id, users, UserV2::from);
    }
}
