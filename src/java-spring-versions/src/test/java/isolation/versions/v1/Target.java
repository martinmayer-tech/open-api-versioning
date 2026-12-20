package isolation.versions.v1;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

/** A planted version 1 type that the planted version 2 types leak. Only IsolationTest reads it. */
public class Target {

    /** A planted version 1 interface. */
    public interface Api {}

    /** A planted version 1 annotation. */
    @Retention(RetentionPolicy.RUNTIME)
    public @interface Mark {}
}
