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
class V2Test {

    @Autowired
    private MockMvc mvc;

    // Covers REQ-002 AC-1.
    @Test
    void knownUserHasTheV2Shape() throws Exception {
        mvc.perform(get("/api/v2/users/1"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"id\":1,\"givenName\":\"Ada\",\"familyName\":\"Lovelace\"}", JsonCompareMode.STRICT));
    }

    // Covers REQ-002 AC-2.
    @Test
    void unknownUserReturnsTheErrorBody() throws Exception {
        mvc.perform(get("/api/v2/users/999"))
                .andExpect(status().isNotFound())
                .andExpect(content().json(
                        "{\"error\":{\"code\":\"USER_NOT_FOUND\",\"message\":\"No user has id 999.\"}}", JsonCompareMode.STRICT));
    }

    // Covers REQ-002 AC-3.
    @Test
    void nonIntegerIdReturns400() throws Exception {
        mvc.perform(get("/api/v2/users/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(content().json(
                        "{\"error\":{\"code\":\"INVALID_ID\",\"message\":\"The id \\\"abc\\\" is not an integer.\"}}",
                        JsonCompareMode.STRICT));
    }
}
