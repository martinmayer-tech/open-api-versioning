package apiversions;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.regex.Pattern;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Runs first. It sets {@code nosniff} on every response, then answers 400 with no body unless the
 * {@code Host} header names a loopback host (ADR-0035). That stops a DNS rebinding page from reading the API.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class LocalOnlyFilter extends OncePerRequestFilter {

    private static final Pattern LOCAL_HOST =
            Pattern.compile("^(localhost|127\\.0\\.0\\.1|\\[::1\\])(:[0-9]{1,5})?$", Pattern.CASE_INSENSITIVE);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        if (!isLocal(request.getHeader("Host"))) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }
        chain.doFilter(request, response);
    }

    /** Whether the header names {@code localhost}, {@code 127.0.0.1}, or {@code [::1]}, with any port. */
    static boolean isLocal(String host) {
        return host != null && LOCAL_HOST.matcher(host).matches();
    }
}
