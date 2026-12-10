package apiversions.users;

import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

/** The in-memory seed that this component owns (ADR-0016). */
@Service
public class SeedUserService implements UserService {

    private static final Map<Integer, User> SEED = Map.of(
            1, new User(1, "Ada", "Lovelace"),
            2, new User(2, "Alan", "Turing"));

    @Override
    public Optional<User> find(int id) {
        return Optional.ofNullable(SEED.get(id));
    }
}
