package apiversions;

import java.net.InetAddress;
import java.util.Locale;
import java.util.Optional;

/** The rule for {@code server.address}: {@code localhost} or a loopback IP literal, and nothing else (ADR-0035). */
public final class LoopbackAddress {

    private LoopbackAddress() {}

    /** Why the address is refused, or empty when it is loopback. */
    public static Optional<String> refusal(String address) {
        if (address == null || address.isBlank()) {
            return Optional.of("server.address is empty, so Tomcat would bind every interface");
        }
        var host = address.strip();
        if (host.startsWith("[") && host.endsWith("]")) {
            host = host.substring(1, host.length() - 1);
        }
        if (host.toLowerCase(Locale.ROOT).equals("localhost")) {
            return Optional.empty();
        }
        try {
            if (InetAddress.ofLiteral(host).isLoopbackAddress()) {
                return Optional.empty();
            }
        } catch (IllegalArgumentException notALiteral) {
            // A host name other than localhost could resolve to any interface.
        }
        return Optional.of("server.address " + address.strip() + " is not a loopback address");
    }

    /** Raised before Tomcat binds when {@code server.address} is not loopback. */
    public static final class Refused extends IllegalStateException {
        Refused(String reason) {
            super(reason + ". The prototype serves loopback only (ADR-0029).");
        }
    }
}
