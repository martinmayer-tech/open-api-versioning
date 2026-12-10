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

    private static final Pattern VERSION_PACKAGE = Pattern.compile("\\.versions\\.v([0-9]+)$");

    /** Returns N for a class in package {@code ...versions.vN}, or empty. */
    static Optional<String> versionOf(Class<?> type) {
        var match = VERSION_PACKAGE.matcher(type.getPackageName());
        return match.find() ? Optional.of(match.group(1)) : Optional.empty();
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
