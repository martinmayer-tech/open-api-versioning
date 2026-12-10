package apiversions.versions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class V1Test {

    @Autowired
    private MockMvc mvc;

    // Covers REQ-001 AC-1.
    @Test
    void knownUserHasTheV1Shape() throws Exception {
        mvc.perform(get("/api/v1/users/1"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"id\":1,\"name\":\"Ada Lovelace\"}", JsonCompareMode.STRICT));
    }

    // Covers REQ-001 AC-2.
    @Test
    void unknownUserReturnsTheErrorBody() throws Exception {
        mvc.perform(get("/api/v1/users/999"))
                .andExpect(status().isNotFound())
                .andExpect(content().json(
                        "{\"error\":{\"code\":\"USER_NOT_FOUND\",\"message\":\"No user has id 999.\"}}", JsonCompareMode.STRICT));
    }

    // Covers REQ-001 AC-3.
    @Test
    void nonIntegerIdReturns400() throws Exception {
        mvc.perform(get("/api/v1/users/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(content().json(
                        "{\"error\":{\"code\":\"INVALID_ID\",\"message\":\"The id \\\"abc\\\" is not an integer.\"}}",
                        JsonCompareMode.STRICT));
    }

    // Covers risk R-002: Spring reads v1.0 as version 1.
    @Test
    void versionAliasServesV1() throws Exception {
        mvc.perform(get("/api/v1.0/users/2"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"id\":2,\"name\":\"Alan Turing\"}", JsonCompareMode.STRICT));
    }
}
