package apiversions;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.server.ConfigurableWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.stereotype.Component;

/** Refuses a {@code server.address} that is not loopback before the web server binds (ADR-0035). */
@Component
public class LoopbackGuard implements WebServerFactoryCustomizer<ConfigurableWebServerFactory> {

    private final String address;

    /** Reads the address from any property source, the command line and environment included. */
    public LoopbackGuard(@Value("${server.address:}") String address) {
        this.address = address;
    }

    @Override
    public void customize(ConfigurableWebServerFactory factory) {
        LoopbackAddress.refusal(address).ifPresent(reason -> {
            throw new LoopbackAddress.Refused(reason);
        });
    }
}
