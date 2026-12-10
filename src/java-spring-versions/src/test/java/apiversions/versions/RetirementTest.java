package apiversions.versions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class RetirementTest {

    private static final Instant DEPRECATED = Instant.parse("2026-12-01T00:00:00Z");
    private static final Instant SUNSET = Instant.parse("2027-06-30T23:59:59Z");

    // Covers REQ-002 AC-1: the Deprecation value is an RFC 9745 structured date.
    @Test
    void deprecationIsUnixSecondsWithAnAtSign() {
        assertThat(new Retirement(DEPRECATED, SUNSET).deprecationHeader()).isEqualTo("@1796083200");
    }

    // Covers REQ-002 AC-1: the Sunset value is an RFC 8594 HTTP date.
    @Test
    void sunsetIsAnHttpDate() {
        assertThat(new Retirement(DEPRECATED, SUNSET).sunsetHeader()).isEqualTo("Wed, 30 Jun 2027 23:59:59 GMT");
    }

    // Covers REQ-002 AC-1: a single-digit day keeps two digits, as RFC 9110 asks.
    @Test
    void sunsetPadsTheDay() {
        var retirement = new Retirement(DEPRECATED, Instant.parse("2031-01-01T00:00:00Z"));
        assertThat(retirement.sunsetHeader()).isEqualTo("Wed, 01 Jan 2031 00:00:00 GMT");
    }

    // Covers REQ-002 AC-1: a sunset at or before the deprecation is a programming error.
    @Test
    void sunsetMustFollowDeprecation() {
        assertThatThrownBy(() -> new Retirement(SUNSET, DEPRECATED)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new Retirement(SUNSET, SUNSET)).isInstanceOf(IllegalArgumentException.class);
    }

    // Covers REQ-002 AC-1: both times are required.
    @Test
    void bothTimesAreRequired() {
        assertThatThrownBy(() -> new Retirement(null, SUNSET)).isInstanceOf(NullPointerException.class);
        assertThatThrownBy(() -> new Retirement(DEPRECATED, null)).isInstanceOf(NullPointerException.class);
    }
}
