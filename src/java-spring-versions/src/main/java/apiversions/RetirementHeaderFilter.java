package apiversions;

import apiversions.versions.Retirement;
import apiversions.versions.VersionRetirement;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;
import org.springframework.util.ClassUtils;
import org.springframework.web.accept.ApiVersionStrategy;
import org.springframework.http.server.PathContainer;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ServletRequestPathUtils;

/**
 * Adds the {@code Deprecation} and {@code Sunset} headers to every response of a retiring
 * version (ADR-0027). It runs before the dispatcher, so error responses keep the headers.
 */
@Component
public class RetirementHeaderFilter extends OncePerRequestFilter {

    private final ApiVersionStrategy strategy;
    private final Map<Comparable<?>, Retirement> retirements = new HashMap<>();

    /** Keys each declared retirement by the version its package names. */
    public RetirementHeaderFilter(List<VersionRetirement> declared, ApiVersionStrategy mvcApiVersionStrategy) {
        this.strategy = mvcApiVersionStrategy;
        for (var declaration : declared) {
            var type = ClassUtils.getUserClass(declaration);
            var version = VersionedHandlerMapping.versionOf(type)
                    .orElseThrow(() -> new IllegalStateException(type.getName() + " is not in a ...versions.vN package"));
            if (retirements.put(strategy.parseVersion(version), declaration.retirement()) != null) {
                throw new IllegalStateException("Version " + version + " declares its retirement twice");
            }
        }
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        retirementFor(ServletRequestPathUtils.parse(request).pathWithinApplication()).ifPresent(retirement -> {
            response.setHeader("Deprecation", retirement.deprecationHeader());
            response.setHeader("Sunset", retirement.sunsetHeader());
        });
        chain.doFilter(request, response);
    }

    /**
     * The retirement of the version that the second path segment names, if it retires. Spring matches
     * the first segment decoded and without {@code ;params}, so {@code /%61pi} counts as {@code /api}.
     * It reads the version from the raw second segment, so {@code v%31} names no version.
     * A segment that does not parse, an overflowing number included, names no version.
     */
    Optional<Retirement> retirementFor(PathContainer path) {
        // Separators and segments alternate, so a match needs separator, api, separator, version, separator.
        var elements = path.elements();
        if (elements.size() < 5
                || !(elements.get(0) instanceof PathContainer.Separator)
                || !(elements.get(1) instanceof PathContainer.PathSegment api && api.valueToMatch().equals("api"))
                || !(elements.get(3) instanceof PathContainer.PathSegment version && version.value().startsWith("v"))) {
            return Optional.empty();
        }
        var raw = ((PathContainer.PathSegment) elements.get(3)).value();
        try {
            return Optional.ofNullable(retirements.get(strategy.parseVersion(raw.substring(1))));
        } catch (RuntimeException notAVersion) {
            return Optional.empty();
        }
    }
}
