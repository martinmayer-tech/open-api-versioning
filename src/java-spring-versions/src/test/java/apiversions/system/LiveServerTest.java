package apiversions.system;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.Collections;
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
        System.out.printf("p95 %.2f ms%n", p95);
        assertThat(p95).isLessThan(50.0);
    }
}
