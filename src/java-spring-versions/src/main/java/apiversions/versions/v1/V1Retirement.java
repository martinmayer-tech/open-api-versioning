package apiversions.versions.v1;

import apiversions.versions.Retirement;
import apiversions.versions.VersionRetirement;
import java.time.Instant;
import org.springframework.stereotype.Component;

/** Version 1 retires on the ADR-0021 dates. The package segment {@code v1} names the version. */
@Component
public class V1Retirement implements VersionRetirement {

    @Override
    public Retirement retirement() {
        return new Retirement(Instant.parse("2026-12-01T00:00:00Z"), Instant.parse("2027-06-30T23:59:59Z"));
    }
}
