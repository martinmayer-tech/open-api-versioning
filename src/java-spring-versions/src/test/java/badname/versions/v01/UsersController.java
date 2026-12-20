package badname.versions.v01;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** A planted controller outside the app's scan. Its package breaks the vN rule, so start-up must fail. */
@RestController
public class UsersController {

    @GetMapping("/users")
    public String list() {
        return "[]";
    }
}
