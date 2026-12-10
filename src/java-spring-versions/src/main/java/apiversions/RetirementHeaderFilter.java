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
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;
import org.springframework.util.ClassUtils;
import org.springframework.web.accept.ApiVersionStrategy;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.UrlPathHelper;

/**
 * Adds the {@code Deprecation} and {@code Sunset} headers to every response of a retiring
 * version (ADR-0027). It runs before the dispatcher, so error responses keep the headers.
 */
@Component
public class RetirementHeaderFilter extends OncePerRequestFilter {

    private static final Pattern VERSION_SEGMENT = Pattern.compile("^/api/v([^/]*)/");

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
        retirementFor(UrlPathHelper.defaultInstance.getPathWithinApplication(request)).ifPresent(retirement -> {
            response.setHeader("Deprecation", retirement.deprecationHeader());
            response.setHeader("Sunset", retirement.sunsetHeader());
        });
        chain.doFilter(request, response);
    }

    /** The retirement of the version that the path's segment after {@code /api/} names, if it retires. */
    Optional<Retirement> retirementFor(String path) {
        var match = VERSION_SEGMENT.matcher(path);
        if (!match.find()) {
            return Optional.empty();
        }
        try {
            return Optional.ofNullable(retirements.get(strategy.parseVersion(match.group(1))));
        } catch (IllegalStateException notAVersion) {
            return Optional.empty();
        }
    }
}
