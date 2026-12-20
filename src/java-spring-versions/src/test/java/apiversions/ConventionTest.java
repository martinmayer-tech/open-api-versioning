package apiversions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import apiversions.users.User;
import apiversions.users.UserService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

@SpringBootTest
@AutoConfigureMockMvc
@Import(probe.versions.v3.UsersController.class)
class ConventionTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping mapping;

    // One bean swap for the whole context: user 1 becomes Grace Hopper in every version.
    @TestBean
    private UserService userService;

    static UserService userService() {
        return id -> id == 1 ? Optional.of(new User(1, "Grace", "Hopper")) : Optional.empty();
    }

    // Covers REQ-003 AC-1: a controller in package probe.versions.v3 mounts itself at /api/v3.
    @Test
    void newVersionPackageMountsItself() throws Exception {
        mvc.perform(get("/api/v3/users/1"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"id\":1,\"version\":3}", JsonCompareMode.STRICT));
    }

    // Covers REQ-003 AC-2.
    @Test
    void unknownVersionReturns404() throws Exception {
        mvc.perform(get("/api/v9/users/1")).andExpect(status().isNotFound()).andExpect(content().string(""));
    }

    // Covers REQ-003 AC-3.
    @Test
    void oneBeanSwapChangesEveryVersion() throws Exception {
        mvc.perform(get("/api/v1/users/1"))
                .andExpect(content().json("{\"id\":1,\"name\":\"Grace Hopper\"}", JsonCompareMode.STRICT));
        mvc.perform(get("/api/v2/users/1"))
                .andExpect(content().json("{\"id\":1,\"givenName\":\"Grace\",\"familyName\":\"Hopper\"}", JsonCompareMode.STRICT));
    }

    // Covers risk R-001 and REQ-003 AC-3 of 0000029: every handler that versionOf versions carries its package prefix and version.
    @Test
    void everyVersionControllerCarriesItsPackageVersion() {
        var versioned = mapping.getHandlerMethods().entrySet().stream()
                .filter(entry -> VersionedHandlerMapping.versionOf(entry.getValue().getBeanType()).isPresent())
                .toList();

        assertThat(versioned).hasSize(3);
        for (var entry : versioned) {
            RequestMappingInfo info = entry.getKey();
            HandlerMethod handler = entry.getValue();
            var version = VersionedHandlerMapping.versionOf(handler.getBeanType()).orElseThrow();
            assertThat(info.getPatternValues()).containsExactly("/api/v{version}/users/{id}");
            assertThat(info.getVersionCondition().getVersion()).isEqualTo(version);
        }
    }

    @Test
    void classOutsideAVersionPackageHasNoVersion() {
        assertThat(VersionedHandlerMapping.versionOf(Application.class)).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"apiversions.versions.v1, 1", "apiversions.versions.v2, 2", "probe.versions.v12, 12", "versions.v3, 3"})
    void validVersionPackageGivesItsNumber(String packageName, String version) {
        assertThat(VersionedHandlerMapping.versionOf(packageName)).contains(version);
    }

    @ParameterizedTest
    @ValueSource(strings = {"apiversions", "apiversions.versions", "apiversions.versions.vendor", "apiversions.v01", "v01"})
    void packageOutsideAVersionPackageHasNoVersion(String packageName) {
        assertThat(VersionedHandlerMapping.versionOf(packageName)).isEmpty();
    }

    // Covers REQ-003 AC-2 of 0000041: a name that looks like a version but breaks v[1-9][0-9]* stops start-up (ADR-0040).
    @ParameterizedTest
    @ValueSource(strings = {"apiversions.versions.v01", "apiversions.versions.v0", "apiversions.versions.V2", "apiversions.versions.v2beta",
        "x.Versions.v1", "x.VERSIONS.v1", "x.versions.vx1", "x.versions.v_1", "x.versions.version1",
        "x.versions.ver1", "x.versions.v\u0661"})
    void badVersionPackageNameThrowsNamingThePackage(String packageName) {
        assertThatIllegalStateException()
                .isThrownBy(() -> VersionedHandlerMapping.versionOf(packageName))
                .withMessageContaining(packageName);
    }
}
