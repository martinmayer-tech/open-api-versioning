package probe.versions.v3;

import apiversions.versions.Retirement;
import apiversions.versions.VersionRetirement;
import java.time.Instant;

/** The probe version's retirement. Its package alone gives it version 3. Only RetirementHeaderTest imports it. */
public class V3Retirement implements VersionRetirement {

    @Override
    public Retirement retirement() {
        return new Retirement(Instant.parse("2030-01-01T00:00:00Z"), Instant.parse("2031-01-01T00:00:00Z"));
    }
}
