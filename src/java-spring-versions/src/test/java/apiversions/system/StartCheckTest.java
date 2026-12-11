package apiversions.system;

import static org.assertj.core.api.Assertions.assertThat;

import apiversions.Application;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class StartCheckTest {

    // Covers REQ-002 AC-3: the app refuses a wildcard address before Tomcat binds.
    @Test
    void wildcardAddressExitsWith2() {
        var captured = new ByteArrayOutputStream();
        var original = System.err;
        int status;
        try {
            System.setErr(new PrintStream(captured, true, StandardCharsets.UTF_8));
            status = Application.start(new String[] {"--server.address=0.0.0.0", "--server.port=0"});
        } finally {
            System.setErr(original);
        }

        assertThat(status).isEqualTo(2);
        assertThat(captured.toString(StandardCharsets.UTF_8)).contains("server.address 0.0.0.0 is not a loopback address");
    }
}
