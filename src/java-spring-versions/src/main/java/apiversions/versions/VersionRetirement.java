package apiversions.versions;

/**
 * A bean in package {@code ...versions.vN} that retires version N (ADR-0027). The package
 * gives the version, as it does for controllers (ADR-0015).
 */
public interface VersionRetirement {

    /** The version's deprecation and sunset times. */
    Retirement retirement();
}
