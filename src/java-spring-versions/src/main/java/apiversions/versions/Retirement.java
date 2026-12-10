package apiversions.versions;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Objects;

/**
 * When a version was deprecated and when it retires (ADR-0021). It formats the
 * {@code Deprecation} header (RFC 9745) and the {@code Sunset} header (RFC 8594).
 */
public record Retirement(Instant deprecatedAt, Instant sunsetAt) {

    private static final DateTimeFormatter HTTP_DATE =
            DateTimeFormatter.ofPattern("EEE, dd MMM yyyy HH:mm:ss 'GMT'", Locale.ENGLISH).withZone(ZoneOffset.UTC);

    public Retirement {
        Objects.requireNonNull(deprecatedAt, "deprecatedAt");
        Objects.requireNonNull(sunsetAt, "sunsetAt");
        if (!sunsetAt.isAfter(deprecatedAt)) {
            throw new IllegalArgumentException("The sunset must come after the deprecation");
        }
    }

    /** The deprecation time as {@code @} and Unix seconds. */
    public String deprecationHeader() {
        return "@" + deprecatedAt.getEpochSecond();
    }

    /** The sunset time as an HTTP date in GMT. */
    public String sunsetHeader() {
        return HTTP_DATE.format(sunsetAt);
    }
}
