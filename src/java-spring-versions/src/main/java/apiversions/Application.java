package apiversions;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.FullyQualifiedAnnotationBeanNameGenerator;

/** Entry point. Fully qualified bean names let each version package hold its own {@code UsersController}. */
@SpringBootApplication(nameGenerator = FullyQualifiedAnnotationBeanNameGenerator.class)
public class Application {

    /** Starts the app, or exits with status 2 on a server address that is not loopback. */
    public static void main(String[] args) {
        var status = start(args);
        if (status != 0) {
            System.exit(status);
        }
    }

    /** Starts the app and returns 0, or prints the refusal to stderr and returns 2 (ADR-0035). */
    public static int start(String[] args) {
        try {
            SpringApplication.run(Application.class, args);
            return 0;
        } catch (RuntimeException failure) {
            for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
                if (cause instanceof LoopbackAddress.Refused refused) {
                    System.err.println(refused.getMessage());
                    return 2;
                }
            }
            throw failure;
        }
    }
}
