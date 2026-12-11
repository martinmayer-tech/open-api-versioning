package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import apiversions.users.ErrorBody;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.json.JsonMapper;

// Runs the real app on Tomcat, so the servlet container's error dispatch takes part.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class HardeningTest {

    private static final HttpClient CLIENT = HttpClient.newHttpClient();
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @LocalServerPort
    private int port;

    private HttpResponse<String> send(String path) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build();
        return CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
    }

    // Covers REQ-001 AC-1.
    @ParameterizedTest
    @CsvSource({
        "/api/v1/users/1, 200",
        "/api/v1/users/abc, 400",
        "/api/v1/users/999, 404",
        "/api/v9/users/1, 404",
        "/nothing, 404"
    })
    void everyResponseCarriesNosniff(String path, int status) throws Exception {
        var response = send(path);

        assertThat(response.statusCode()).isEqualTo(status);
        assertThat(response.headers().firstValue("X-Content-Type-Options")).contains("nosniff");
    }

    // Covers REQ-001 AC-2.
    @Test
    void longIdEchoIsCappedAt64Bytes() throws Exception {
        var response = send("/api/v1/users/" + "a".repeat(200));

        assertThat(response.statusCode()).isEqualTo(400);
        var message = JSON.readTree(response.body()).at("/error/message").asString();
        assertThat(message).isEqualTo("The id \"" + "a".repeat(64) + "...\" is not an integer.");
    }

    // Covers REQ-001 AC-2.
    @Test
    void shortIdKeepsTheExistingMessage() {
        assertThat(ErrorBody.invalidId("abc").error().message()).isEqualTo("The id \"abc\" is not an integer.");
        assertThat(ErrorBody.invalidId("a".repeat(64)).error().message())
                .isEqualTo("The id \"" + "a".repeat(64) + "\" is not an integer.");
    }

    // Covers REQ-001 AC-3.
    @Test
    void capStopsBeforeASplitCharacter() {
        var message = ErrorBody.invalidId("a".repeat(63) + "é" + "b").error().message();

        assertThat(message).isEqualTo("The id \"" + "a".repeat(63) + "...\" is not an integer.");
    }
}
