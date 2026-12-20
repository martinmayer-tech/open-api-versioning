package apiversions;

import java.lang.reflect.Method;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.web.accept.DefaultApiVersionStrategy;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/**
 * Reads the version from the controller package {@code ...versions.vN}. It prefixes
 * {@code /api/v{version}}, sets version N, and registers N as supported (ADR-0015).
 */
public class VersionedHandlerMapping extends RequestMappingHandlerMapping {

    /**
     * A last segment that starts with v in any case and holds any digit, under a {@code versions}
     * segment in any case. A top-level {@code versions} package counts too.
     */
    private static final Pattern VERSION_LIKE =
            Pattern.compile("(?:^|\\.)((?i:versions))\\.([vV][^.]*\\p{Nd}[^.]*)$");

    private static final Pattern VERSION_NAME = Pattern.compile("v([1-9][0-9]*)");

    /** Returns N for a class in package {@code ...versions.vN}, or empty. */
    static Optional<String> versionOf(Class<?> type) {
        return versionOf(type.getPackageName());
    }

    /**
     * Returns N for package {@code ...versions.vN}, or empty outside a version package. A last
     * segment that looks like a version but breaks {@code v[1-9][0-9]*} throws (ADR-0040).
     */
    static Optional<String> versionOf(String packageName) {
        var candidate = VERSION_LIKE.matcher(packageName);
        if (!candidate.find()) {
            return Optional.empty();
        }
        var name = VERSION_NAME.matcher(candidate.group(2));
        if (!candidate.group(1).equals("versions") || !name.matches()) {
            throw new IllegalStateException("Package " + packageName
                    + " looks like a version package but is not v, then 1 to 9, then digits");
        }
        return Optional.of(name.group(1));
    }

    @Override
    protected RequestMappingInfo getMappingForMethod(Method method, Class<?> handlerType) {
        var info = super.getMappingForMethod(method, handlerType);
        var version = versionOf(handlerType);
        if (info == null || version.isEmpty()) {
            return info;
        }
        if (getBuilderConfiguration().getApiVersionStrategy() instanceof DefaultApiVersionStrategy strategy) {
            strategy.addMappedVersion(version.get());
        }
        return RequestMappingInfo.paths("/api/v{version}")
                .version(version.get())
                .options(getBuilderConfiguration())
                .build()
                .combine(info);
    }
}
