package apiversions.versions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@Import({probe.versions.v3.UsersController.class, probe.versions.v3.V3Retirement.class})
class RetirementHeaderTest {

    private static final String DEPRECATION = "@1796083200";
    private static final String SUNSET = "Wed, 30 Jun 2027 23:59:59 GMT";

    @Autowired
    private MockMvc mvc;

    // Covers REQ-001 AC-1 and AC-2, with the v1.0 and v01 aliases that Spring serves as v1.
    @ParameterizedTest
    @CsvSource({
        "/api/v1/users/1, 200",
        "/api/v1/users/999, 404",
        "/api/v1/users/abc, 400",
        "/api/v1/nothing, 404",
        "/api/v1.0/users/2, 200",
        "/api/v01/users/2, 200",
        "/api/v-1/users/2, 200"
    })
    void everyV1ResponseCarriesBothHeaders(String path, int status) throws Exception {
        mvc.perform(get(path))
                .andExpect(status().is(status))
                .andExpect(header().string("Deprecation", DEPRECATION))
                .andExpect(header().string("Sunset", SUNSET));
    }

    // Covers REQ-001 AC-2: a wrong method still reaches v1.
    @Test
    void methodNotAllowedCarriesBothHeaders() throws Exception {
        mvc.perform(post("/api/v1/users/1"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Deprecation", DEPRECATION))
                .andExpect(header().string("Sunset", SUNSET));
    }

    // Covers REQ-001 AC-3, REQ-002 AC-3, and risk R-002 (/api/v10/).
    @ParameterizedTest
    @ValueSource(strings = {
        "/api/v2/users/1", "/api/v9/users/1", "/api/v10/users/1", "/api/v1x/users/1",
        "/api/v1", "/api/x1/users/1", "/api/v/users/1", "/api/V1/users/1", "/other/v1/users/1"
    })
    void otherPathsCarryNeitherHeader(String path) throws Exception {
        mvc.perform(get(path))
                .andExpect(header().doesNotExist("Deprecation"))
                .andExpect(header().doesNotExist("Sunset"));
    }

    // Covers REQ-002 AC-2: a bean in package probe.versions.v3 retires version 3 with no other file changed.
    @Test
    void aDeclaredVersionCarriesItsOwnDates() throws Exception {
        mvc.perform(get("/api/v3/users/1"))
                .andExpect(status().isOk())
                .andExpect(header().string("Deprecation", "@1893456000"))
                .andExpect(header().string("Sunset", "Wed, 01 Jan 2031 00:00:00 GMT"));
    }

    // Covers REQ-001 AC-1: a version too large for an int is no version, so the contract 404 holds.
    @ParameterizedTest
    @ValueSource(strings = {
        "/api/v99999999999999999999/users/1", "/api/v2147483648/users/1", "/api/v1.2147483648/users/1"
    })
    void anOverflowingVersionGets404WithAnEmptyBody(String path) throws Exception {
        mvc.perform(get(path))
                .andExpect(status().isNotFound())
                .andExpect(content().string(""))
                .andExpect(header().doesNotExist("Deprecation"));
    }

    // Covers REQ-001 AC-2: Spring routes on the raw path, so an encoded digit names no version.
    @Test
    void anEncodedVersionCarriesNeitherHeader() throws Exception {
        mvc.perform(get(URI.create("/api/v%31/users/1")))
                .andExpect(status().isNotFound())
                .andExpect(content().string(""))
                .andExpect(header().doesNotExist("Deprecation"))
                .andExpect(header().doesNotExist("Sunset"));
    }

    // Covers REQ-001 AC-2: Spring reads the version from the raw second segment and leaves dot segments in place.
    @ParameterizedTest
    @CsvSource({
        "/api/v1/../v2/users/1, true",
        "/api/v2/../v1/users/1, false",
        "/api/./v1/users/1, false"
    })
    void aDotSegmentPathFollowsTheRawSecondSegment(String path, boolean retiring) throws Exception {
        var result = mvc.perform(get(URI.create(path))).andExpect(status().isNotFound());
        if (retiring) {
            result.andExpect(header().string("Deprecation", DEPRECATION));
        } else {
            result.andExpect(header().doesNotExist("Deprecation"));
        }
    }
}
