package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import apiversions.users.ErrorBody;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.json.JsonMapper;

// Sends raw HTTP over TCP, because the JDK client won't set a custom Host header.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LocalHostTest {

    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final ErrorBody REFUSAL =
            new ErrorBody(new ErrorBody.Detail("HOST_NOT_ALLOWED", "The Host header is not a loopback name."));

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
        "192.168.1.10:8080, 400",
        "localhost:1, 200",
        "localhost:65535, 200",
        "localhost:65536, 400",
        "localhost:99999, 400",
        "localhost:0, 400",
        "localhost:080, 400",
        "localhost:, 400",
        "[::1]:0, 400"
    })
    void onlyALocalHostGetsThrough(String host, int status) throws Exception {
        var response = exchange("GET /api/v1/users/1 HTTP/1.1\r\nHost: " + host + "\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 " + status);
        assertThat(response).containsIgnoringCase("X-Content-Type-Options: nosniff");
        if (status == 400) {
            assertRefused(response);
        }
    }

    // The refusal is the shared JSON error body, with nosniff, and no user data.
    private static void assertRefused(String response) {
        assertThat(response).startsWith("HTTP/1.1 400");
        assertThat(response).containsIgnoringCase("X-Content-Type-Options: nosniff");
        assertThat(response).containsIgnoringCase("Content-Type: application/json");
        assertThat(response).doesNotContain("Ada");
        var body = response.substring(response.indexOf("\n\n") + 2);
        assertThat(JSON.readTree(body)).isEqualTo(JSON.valueToTree(REFUSAL));
    }

    // Covers REQ-002 AC-1: an HTTP/1.0 request may omit Host, and the filter refuses it.
    @ParameterizedTest
    @CsvSource({"/api/v1/users/1", "/api/v2/users/1"})
    void missingHostGets400(String path) throws Exception {
        var response = exchange("GET " + path + " HTTP/1.0\r\n\r\n");

        assertRefused(response);
    }

    // Covers REQ-002 AC-1: Tomcat refuses a Host it cannot parse before any filter runs.
    @ParameterizedTest
    @ValueSource(strings = {"localhost:8o", "[::1", "local host"})
    void aMalformedHostGets400FromTomcat(String host) throws Exception {
        var response = exchange("GET /api/v1/users/1 HTTP/1.1\r\nHost: " + host + "\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 400");
        assertThat(response).doesNotContain("Ada");
    }

    // Covers REQ-002 AC-1: Tomcat refuses an absolute-form target whose authority differs from Host.
    @ParameterizedTest
    @CsvSource({"http://evil.example/api/v1/users/1, localhost", "http://evil.example:8080/api/v1/users/1, localhost:8080"})
    void aForeignAuthorityInTheTargetGets400(String target, String host) throws Exception {
        var response = exchange("GET " + target + " HTTP/1.1\r\nHost: " + host + "\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 400");
        assertThat(response).doesNotContain("Ada");
    }

    // Covers REQ-002 AC-1: an absolute-form target that agrees with a foreign Host reaches the filter.
    @Test
    void aForeignAuthorityThatMatchesHostGetsTheJsonRefusal() throws Exception {
        assertRefused(exchange(
                "GET http://evil.example/api/v1/users/1 HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n"));
    }

    // Covers REQ-002 AC-1: Tomcat refuses a request with two Host headers before any filter.
    @Test
    void twoHostHeadersGet400() throws Exception {
        var response = exchange(
                "GET /api/v1/users/1 HTTP/1.1\r\nHost: localhost\r\nHost: evil.example\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 400");
        assertThat(response).doesNotContain("Ada");
    }

    // Covers REQ-002 AC-3: Tomcat's CoyoteAdapter answers OPTIONS * itself, before any valve or filter.
    // The answer lists methods only and carries no user data. ADR-0044 records the gap.
    @Test
    void optionsStarIsAnsweredByTomcatWithNoData() throws Exception {
        var response = exchange("OPTIONS * HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n");

        assertThat(response).startsWith("HTTP/1.1 200");
        assertThat(response).contains("Allow: GET, HEAD, POST, PUT, DELETE, OPTIONS");
        assertThat(response).contains("Content-Length: 0");
        assertThat(response).doesNotContain("Ada");
    }
}
