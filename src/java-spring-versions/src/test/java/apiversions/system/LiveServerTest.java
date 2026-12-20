package apiversions.system;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.Socket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.stream.Collectors;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.json.JsonMapper;

// Runs the real app on Tomcat over TCP, with no mock between client and server.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LiveServerTest {

    private static final HttpClient CLIENT = HttpClient.newHttpClient();
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @LocalServerPort
    private int port;

    private HttpResponse<String> send(String path) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build();
        return CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
    }

    // Covers REQ-001 AC-1, REQ-001 AC-2, REQ-001 AC-3, REQ-002 AC-1, REQ-002 AC-2, REQ-002 AC-3, and REQ-003 AC-2 over TCP.
    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', textBlock = """
            /api/v1/users/1   | 200 | `{"id":1,"name":"Ada Lovelace"}`
            /api/v2/users/1   | 200 | `{"id":1,"givenName":"Ada","familyName":"Lovelace"}`
            /api/v1/users/999 | 404 | `{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}`
            /api/v2/users/999 | 404 | `{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}`
            /api/v1/users/abc | 400 | `{"error":{"code":"INVALID_ID","message":"The id \\"abc\\" is not an integer."}}`
            /api/v2/users/abc | 400 | `{"error":{"code":"INVALID_ID","message":"The id \\"abc\\" is not an integer."}}`
            /api/v9/users/1   | 404 | ``
            /api/v99999999999999999999/users/1 | 404 | ``
            /api/v2147483648/users/1           | 404 | ``
            /api/v1.2147483648/users/1         | 404 | ``
            """)
    void servesTheContract(String path, int status, String body) throws Exception {
        var response = send(path);

        assertThat(response.statusCode()).isEqualTo(status);
        if (body.isEmpty()) {
            assertThat(response.body()).isEmpty();
        } else {
            assertThat(JSON.readTree(response.body())).isEqualTo(JSON.readTree(body));
        }
    }

    // Covers REQ-001 AC-1, AC-2, and AC-3 over TCP, including the servlet container's error dispatch.
    @ParameterizedTest
    @CsvSource({
        "/api/v1/users/1, 200, true",
        "/api/v1/users/999, 404, true",
        "/api/v1/users/abc, 400, true",
        "/api/v1/nothing, 404, true",
        "/api/v2/users/1, 200, false",
        "/api/v9/users/1, 404, false"
    })
    void retirementHeadersReachTheClient(String path, int status, boolean retiring) throws Exception {
        var response = send(path);

        assertThat(response.statusCode()).isEqualTo(status);
        if (retiring) {
            assertThat(response.headers().firstValue("Deprecation")).contains("@1796083200");
            assertThat(response.headers().firstValue("Sunset")).contains("Wed, 30 Jun 2027 23:59:59 GMT");
        } else {
            assertThat(response.headers().firstValue("Deprecation")).isEmpty();
            assertThat(response.headers().firstValue("Sunset")).isEmpty();
        }
    }

    // Sends the request line as written, because the JDK client may rewrite an encoded or dot-segment path.
    private String exchange(String target) throws Exception {
        try (var socket = new Socket("127.0.0.1", port)) {
            var request = "GET " + target + " HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n";
            socket.getOutputStream().write(request.getBytes(StandardCharsets.US_ASCII));
            socket.getOutputStream().flush();
            var reader = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            return reader.lines().collect(Collectors.joining("\n"));
        }
    }

    // Covers REQ-001 AC-2 over TCP: the headers follow the segments Spring routes on, a decoded /api included.
    @ParameterizedTest
    @CsvSource({
        "/api/v%31/users/1, false",
        "/api/v1/../v2/users/1, true",
        "/api/v2/../v1/users/1, false",
        "/api/v1;x=1/users/1, false",
        "/api/v-1/users/1, true",
        "/%61pi/v1/users/1, true",
        "/api;x/v1/users/1, true",
        "/api;jsessionid=1/v1/users/1, true"
    })
    void retirementHeadersFollowTheRoutedPath(String target, boolean retiring) throws Exception {
        var response = exchange(target);

        assertThat(response).doesNotStartWith("HTTP/1.1 500");
        if (retiring) {
            assertThat(response).contains("Deprecation: @1796083200");
        } else {
            assertThat(response).doesNotContain("Deprecation:").doesNotContain("Sunset:");
        }
    }

    // Covers NFR-001: p95 under 50 ms over 100 sequential requests.
    @Test
    void p95LatencyIsUnder50Milliseconds() throws Exception {
        send("/api/v2/users/1");
        var samples = new ArrayList<Double>();
        for (var i = 0; i < 100; i++) {
            var start = System.nanoTime();
            var response = send("/api/v" + (i % 2 + 1) + "/users/1");
            samples.add((System.nanoTime() - start) / 1_000_000.0);
            assertThat(response.statusCode()).isEqualTo(200);
        }
        Collections.sort(samples);
        var p95 = samples.get(94);
        assertThat(p95).as("p95 %.2f ms", p95).isLessThan(50.0);
    }
}
