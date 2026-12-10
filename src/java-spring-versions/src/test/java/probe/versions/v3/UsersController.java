package probe.versions.v3;

import apiversions.users.UserResponder;
import apiversions.users.UserService;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** A probe version outside the app's scan. Only ConventionTest imports it. Its package alone gives it version 3. */
@RestController
@RequestMapping("/users")
public class UsersController {

    private final UserService users;

    public UsersController(UserService users) {
        this.users = users;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> get(@PathVariable String id) {
        return UserResponder.respond(id, users, user -> Map.of("id", user.id(), "version", 3));
    }
}
