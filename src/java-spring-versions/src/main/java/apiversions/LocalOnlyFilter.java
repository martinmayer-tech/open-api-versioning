package apiversions;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Runs first. It sets {@code nosniff} on every response, then answers 400 with the shared error body
 * unless the {@code Host} header names a loopback host (ADR-0035). That stops a DNS rebinding page
 * from reading the API.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class LocalOnlyFilter extends OncePerRequestFilter {

    private static final Pattern LOCAL_HOST =
            Pattern.compile("^(localhost|127\\.0\\.0\\.1|\\[::1\\])(:[1-9][0-9]{0,4})?$", Pattern.CASE_INSENSITIVE);

    private static final int MAX_PORT = 65535;

    /** The body that the users endpoints use for an error, with the host refusal inside. */
    private static final byte[] REFUSAL =
            "{\"error\":{\"code\":\"HOST_NOT_ALLOWED\",\"message\":\"The Host header is not a loopback name.\"}}"
                    .getBytes(StandardCharsets.UTF_8);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        if (!isLocal(request.getHeader("Host"))) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getOutputStream().write(REFUSAL);
            return;
        }
        chain.doFilter(request, response);
    }

    /**
     * Whether the header names {@code localhost}, {@code 127.0.0.1}, or {@code [::1]}. A port, when
     * present, runs from 1 to 65535 with no leading zero.
     */
    static boolean isLocal(String host) {
        if (host == null) {
            return false;
        }
        var match = LOCAL_HOST.matcher(host);
        return match.matches() && (match.group(2) == null || Integer.parseInt(match.group(2).substring(1)) <= MAX_PORT);
    }
}
