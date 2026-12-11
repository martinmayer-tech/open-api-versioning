package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

// Sends raw HTTP over TCP, because the JDK client won't set a custom Host header.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LocalHostTest {

    @LocalServerPort
    private int port;

    private String exchange(String request) throws Exception {
        try (var socket = new Socket("127.0.0.1", port)) {
            socket.getOutputStream().write(request.getBytes(StandardCharsets.US_ASCII));
            socket.getOutputStream().flush();
            var reader = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            return reader.lines().collect(Collectors.joining("\n"));
        }
    }

    // Covers REQ-002 AC-1.
    @ParameterizedTest
    @CsvSource({
        "localhost, 200",
        "localhost:8080, 200",
        "LocalHost:8080, 200",
        "127.0.0.1:8080, 200",
        "[::1]:8080, 200",
        "evil.example, 400",
        "evil.example:8080, 400",
        "localhost.evil.example, 400",
        "127.0.0.1.evil.example, 400",
        "192.168.1.10:8080, 400"
    })
    void onlyALocalHostGetsThrough(String host, int status) throws Exception {
        var response = exchange("GET /api/v1/users/1 HTTP/1.1\r\nHost: " + host + "\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 " + status);
        assertThat(response).containsIgnoringCase("X-Content-Type-Options: nosniff");
        if (status == 400) {
            assertThat(response).doesNotContain("Ada");
        }
    }

    // Covers REQ-002 AC-1: an HTTP/1.0 request may omit Host, and the filter refuses it.
    @ParameterizedTest
    @CsvSource({"/api/v1/users/1", "/api/v2/users/1"})
    void missingHostGets400(String path) throws Exception {
        var response = exchange("GET " + path + " HTTP/1.0\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 400");
        assertThat(response).doesNotContain("Ada");
    }
}
