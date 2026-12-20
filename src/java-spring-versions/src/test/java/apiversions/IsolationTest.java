package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import isolation.versions.v1.Target;
import isolation.versions.v2.Leaks;
import java.io.IOException;
import java.lang.annotation.Annotation;
import java.lang.reflect.AnnotatedElement;
import java.lang.reflect.GenericArrayType;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.lang.reflect.WildcardType;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** Proves that no version package names another, in its source text or its class signatures (ADR-0044). */
class IsolationTest {

    private static final Path VERSIONS_SOURCE = Path.of("src/main/java/apiversions/versions");

    private static final Pattern VERSION_PACKAGE = Pattern.compile("\\.versions\\.v([0-9]+)$");

    private static final Pattern VERSION_PATH = Pattern.compile("/versions/v([0-9]+)/");

    // Java reaches another package only through an import or a fully qualified name, and both spell it out.
    private static final Pattern VERSION_REFERENCE = Pattern.compile("\\bversions\\.v([0-9]+)\\b");

    private static final Path V2_FILE = Path.of("src/main/java/apiversions/versions/v2/Leak.java");

    // Covers REQ-003 AC-1 of 0000041.
    @Test
    void realVersionPackagesStayApart() throws Exception {
        var sources = versionSources();
        var types = versionTypes();

        assertThat(sources.keySet().stream().map(path -> versionOf(path).orElseThrow()).distinct())
                .contains("1", "2");
        assertThat(types.stream().map(type -> versionOf(type).orElseThrow()).distinct()).contains("1", "2");
        assertThat(violations(types, sources)).isEmpty();
    }

    // Covers REQ-003 AC-1 of 0000041: a planted import fails the check.
    @Test
    void plantedImportIsReported() {
        var text = "package apiversions.versions.v2;\n\nimport apiversions.versions.v1.UserV1;\n";

        assertThat(violations(List.of(), Map.of(V2_FILE, text)))
                .containsExactly(V2_FILE + " names versions.v1");
    }

    @Test
    void plantedFullyQualifiedNameIsReported() {
        var text = "package apiversions.versions.v2;\n\nclass Leak { apiversions.versions.v10.UserV10 user; }\n";

        assertThat(violations(List.of(), Map.of(V2_FILE, text)))
                .containsExactly(V2_FILE + " names versions.v10");
    }

    @Test
    void ownVersionAndSharedPackagesAreAllowed() {
        var text = "package apiversions.versions.v2;\n\nimport apiversions.versions.Retirement;\n"
                + "import apiversions.versions.v2.UserV2;\n";
        var shared = Path.of("src/main/java/apiversions/versions/Retirement.java");

        assertThat(violations(List.of(), Map.of(V2_FILE, text, shared, "import apiversions.versions.v1.UserV1;")))
                .isEmpty();
    }

    // Covers REQ-003 AC-1 of 0000041: each planted signature leak fails the check.
    @ParameterizedTest
    @ValueSource(classes = {Leaks.Field.class, Leaks.Generic.class, Leaks.Parameter.class, Leaks.Return.class,
            Leaks.Superclass.class, Leaks.Interface.class, Leaks.Annotation.class})
    void plantedSignatureLeakIsReported(Class<?> leak) {
        assertThat(violations(List.of(leak), Map.of())).isNotEmpty().allMatch(line -> line.startsWith(leak.getName()));
    }

    @ParameterizedTest
    @ValueSource(classes = {Leaks.Clean.class, Leaks.class, Target.class, Target.Api.class, IsolationTest.class})
    void typeThatNamesNoOtherVersionPasses(Class<?> type) {
        assertThat(violations(List.of(type), Map.of())).isEmpty();
    }

    /**
     * Lists each source file and each type in a {@code versions.vN} package that names another
     * version package. Types and files outside a version package are skipped.
     */
    static List<String> violations(Collection<Class<?>> types, Map<Path, String> sources) {
        var found = new ArrayList<String>();
        sources.forEach((path, text) -> versionOf(path).ifPresent(own -> VERSION_REFERENCE.matcher(text).results()
                .map(match -> match.group(1))
                .filter(other -> !other.equals(own))
                .distinct()
                .forEach(other -> found.add(path + " names versions.v" + other))));
        for (var type : types) {
            versionOf(type).ifPresent(own -> referencedTypes(type).stream()
                    .filter(used -> versionOf(used).filter(other -> !other.equals(own)).isPresent())
                    .forEach(used -> found.add(type.getName() + " uses " + used.getName())));
        }
        return found;
    }

    private static Optional<String> versionOf(Class<?> type) {
        var match = VERSION_PACKAGE.matcher(type.getPackageName());
        return match.find() ? Optional.of(match.group(1)) : Optional.empty();
    }

    private static Optional<String> versionOf(Path path) {
        var match = VERSION_PATH.matcher(path.toString().replace('\\', '/'));
        return match.find() ? Optional.of(match.group(1)) : Optional.empty();
    }

    /** The types a class names in its superclass, interfaces, fields, methods, constructors, and annotations. */
    private static Set<Class<?>> referencedTypes(Class<?> type) {
        var used = new LinkedHashSet<Class<?>>();
        var signatures = new ArrayList<Type>();
        var annotated = new ArrayList<AnnotatedElement>(List.of(type));
        if (type.getGenericSuperclass() != null) {
            signatures.add(type.getGenericSuperclass());
        }
        signatures.addAll(List.of(type.getGenericInterfaces()));
        for (var field : type.getDeclaredFields()) {
            signatures.add(field.getGenericType());
            annotated.add(field);
        }
        for (var method : type.getDeclaredMethods()) {
            signatures.add(method.getGenericReturnType());
            signatures.addAll(List.of(method.getGenericParameterTypes()));
            annotated.add(method);
        }
        for (var constructor : type.getDeclaredConstructors()) {
            signatures.addAll(List.of(constructor.getGenericParameterTypes()));
            annotated.add(constructor);
        }
        signatures.forEach(signature -> addClasses(signature, used));
        annotated.stream()
                .flatMap(element -> Stream.of(element.getDeclaredAnnotations()))
                .map(Annotation::annotationType)
                .forEach(used::add);
        return used;
    }

    private static void addClasses(Type signature, Set<Class<?>> used) {
        switch (signature) {
            case Class<?> plain when plain.isArray() -> addClasses(plain.getComponentType(), used);
            case Class<?> plain -> used.add(plain);
            case ParameterizedType generic -> {
                addClasses(generic.getRawType(), used);
                Stream.of(generic.getActualTypeArguments()).forEach(argument -> addClasses(argument, used));
            }
            case GenericArrayType array -> addClasses(array.getGenericComponentType(), used);
            case WildcardType wildcard -> {
                Stream.of(wildcard.getUpperBounds()).forEach(bound -> addClasses(bound, used));
                Stream.of(wildcard.getLowerBounds()).forEach(bound -> addClasses(bound, used));
            }
            default -> {
                // A type variable names no class of its own.
            }
        }
    }

    /** Reads every source file under each {@code versions/vN} folder. */
    private static Map<Path, String> versionSources() throws IOException {
        var sources = new LinkedHashMap<Path, String>();
        try (var files = Files.walk(VERSIONS_SOURCE)) {
            for (var file : files.filter(path -> path.toString().endsWith(".java"))
                    .filter(path -> versionOf(path).isPresent())
                    .sorted().toList()) {
                sources.put(file, Files.readString(file));
            }
        }
        return sources;
    }

    /** Loads every compiled class, nested ones included, from each {@code apiversions.versions.vN} package. */
    private static List<Class<?>> versionTypes() throws Exception {
        var classes = Path.of(Application.class.getProtectionDomain().getCodeSource().getLocation().toURI());
        var types = new ArrayList<Class<?>>();
        try (var files = Files.walk(classes.resolve("apiversions/versions"))) {
            for (var file : files.filter(path -> path.toString().endsWith(".class")).sorted().toList()) {
                var name = classes.relativize(file).toString().replace('\\', '/').replace('/', '.');
                var type = Class.forName(name.substring(0, name.length() - ".class".length()), false,
                        IsolationTest.class.getClassLoader());
                if (versionOf(type).isPresent()) {
                    types.add(type);
                }
            }
        }
        return types;
    }
}
