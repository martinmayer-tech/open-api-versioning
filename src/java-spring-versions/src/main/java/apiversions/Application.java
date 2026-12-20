package apiversions;

import java.util.Optional;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.FullyQualifiedAnnotationBeanNameGenerator;

/** Entry point. Fully qualified bean names let each version package hold its own {@code UsersController}. */
@SpringBootApplication(nameGenerator = FullyQualifiedAnnotationBeanNameGenerator.class)
public class Application {

    /** Starts the app, or exits with status 2 on a server address that is not loopback. */
    public static void main(String[] args) {
        Optional.of(start(args)).filter(status -> status != 0).ifPresent(System::exit);
    }

    /** Starts the app and returns 0, or prints the refusal to stderr and returns 2 (ADR-0035). */
    public static int start(String[] args) {
        return launch(args).isPresent() ? 0 : 2;
    }

    /** Starts the app and returns its context, or prints the refusal to stderr and returns empty. */
    static Optional<ConfigurableApplicationContext> launch(String[] args) {
        try {
            return Optional.of(SpringApplication.run(Application.class, args));
        } catch (RuntimeException failure) {
            for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
                if (cause instanceof LoopbackAddress.Refused refused) {
                    System.err.println(refused.getMessage());
                    return Optional.empty();
                }
            }
            throw failure;
        }
    }
}
