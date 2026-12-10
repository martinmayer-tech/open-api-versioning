package apiversions;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.FullyQualifiedAnnotationBeanNameGenerator;

/** Entry point. Fully qualified bean names let each version package hold its own {@code UsersController}. */
@SpringBootApplication(nameGenerator = FullyQualifiedAnnotationBeanNameGenerator.class)
public class Application {

    /** Starts the app. */
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
