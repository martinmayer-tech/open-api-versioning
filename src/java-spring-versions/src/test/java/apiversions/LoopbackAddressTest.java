package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class LoopbackAddressTest {

    // Covers REQ-002 AC-2.
    @ParameterizedTest
    @ValueSource(strings = {"127.0.0.1", "127.0.0.2", "::1", "[::1]", "localhost", "LOCALHOST"})
    void passesLoopback(String address) {
        assertThat(LoopbackAddress.refusal(address)).isEmpty();
    }

    // Covers REQ-002 AC-2.
    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"0.0.0.0", "::", "[::]", "192.168.1.10", "10.0.0.1", "example.com", "localhost.example.com", "[::1"})
    void refusesEverythingElse(String address) {
        assertThat(LoopbackAddress.refusal(address)).isPresent();
    }
}
