package isolation.versions.v2;

import isolation.versions.v1.Target;
import java.util.List;

/** Planted version 2 types. Each one names version 1 in one place, so IsolationTest must report each. */
public final class Leaks {

    private Leaks() {}

    /** Leaks through a field type. */
    public static class Field {
        Target target;
    }

    /** Leaks through a type argument of a field. */
    public static class Generic {
        List<Target> targets;
    }

    /** Leaks through a method parameter. */
    public static class Parameter {
        void take(Target target) {}
    }

    /** Leaks through a method return type. */
    public static class Return {
        Target give() {
            return null;
        }
    }

    /** Leaks through a superclass. */
    public static class Superclass extends Target {}

    /** Leaks through an interface. */
    public static class Interface implements Target.Api {}

    /** Leaks through an annotation. */
    @Target.Mark
    public static class Annotation {}

    /** Names no other version. */
    public static class Clean {
        String name;
    }
}
