package apiversions.users;

import java.util.function.Function;
import org.springframework.http.ResponseEntity;

/** The shared lookup every version controller calls. A version supplies only its render step. */
public final class UserResponder {

    private UserResponder() {}

    /** Parses the raw id, finds the user, and renders it, or returns the shared error body. */
    public static ResponseEntity<Object> respond(String rawId, UserService users, Function<User, Object> render) {
        var id = UserId.parse(rawId);
        if (id.isEmpty()) {
            return ResponseEntity.badRequest().body(ErrorBody.invalidId(rawId));
        }
        return users.find(id.getAsInt())
                .<ResponseEntity<Object>>map(user -> ResponseEntity.ok(render.apply(user)))
                .orElseGet(() -> ResponseEntity.status(404).body(ErrorBody.notFound(id.getAsInt())));
    }
}
