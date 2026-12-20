package apiversions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import apiversions.versions.Retirement;
import apiversions.versions.VersionRetirement;
import apiversions.versions.v1.V1Retirement;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.accept.ApiVersionStrategy;

@SpringBootTest
class RetirementHeaderFilterTest {

    @Autowired
    private ApiVersionStrategy strategy;

    /** A declaration outside any {@code ...versions.vN} package. */
    static class Unversioned implements VersionRetirement {
        @Override
        public Retirement retirement() {
            return new Retirement(Instant.EPOCH, Instant.EPOCH.plusSeconds(1));
        }
    }

    // Covers REQ-002: a bean outside a version package names no version, so the app refuses to start.
    @Test
    void aDeclarationOutsideAVersionPackageFails() {
        assertThatThrownBy(() -> new RetirementHeaderFilter(List.of(new Unversioned()), strategy))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Unversioned");
    }

    // Covers REQ-002: two declarations for one version would leave its dates unclear.
    @Test
    void twoDeclarationsForOneVersionFail() {
        assertThatThrownBy(() -> new RetirementHeaderFilter(List.of(new V1Retirement(), new V1Retirement()), strategy))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("twice");
    }

    // Covers REQ-001 AC-1: any parse failure, an overflow included, names no version instead of failing.
    @ParameterizedTest
    @ValueSource(strings = {
        "/api/v99999999999999999999/users/1", "/api/v2147483648/users/1", "/api/v1.2147483648/users/1",
        "/api/v%31/users/1", "/api/v1;x=1/users/1", "/api/v/users/1"
    })
    void aSegmentThatDoesNotParseNamesNoVersion(String path) {
        var filter = new RetirementHeaderFilter(List.of(new V1Retirement()), strategy);

        assertThat(filter.retirementFor(path)).isEmpty();
    }
}
