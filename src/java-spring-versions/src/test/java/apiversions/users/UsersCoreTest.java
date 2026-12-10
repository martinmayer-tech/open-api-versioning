package apiversions.users;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

// Covers REQ-001 AC-1, REQ-001 AC-2, and REQ-001 AC-3 at unit level.
class UsersCoreTest {

    @Test
    void seedHoldsAdaAndAlan() {
        var users = new SeedUserService();

        assertThat(users.find(1)).contains(new User(1, "Ada", "Lovelace"));
        assertThat(users.find(2)).contains(new User(2, "Alan", "Turing"));
    }

    @Test
    void seedReturnsEmptyForUnknownId() {
        assertThat(new SeedUserService().find(999)).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"1,1", "007,7", "999999999,999999999"})
    void parseAcceptsDigits(String raw, int expected) {
        assertThat(UserId.parse(raw)).hasValue(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "abc", "-1", "+1", "1.5", " 1", "1 ", "1\n", "1000000000", "١"})
    void parseRejectsOtherValues(String raw) {
        assertThat(UserId.parse(raw)).isEmpty();
    }

    @Test
    void notFoundBodyNamesTheId() {
        assertThat(ErrorBody.notFound(9)).isEqualTo(new ErrorBody(new ErrorBody.Detail("USER_NOT_FOUND", "No user has id 9.")));
    }

    @Test
    void invalidIdBodyQuotesTheValue() {
        assertThat(ErrorBody.invalidId("abc"))
                .isEqualTo(new ErrorBody(new ErrorBody.Detail("INVALID_ID", "The id \"abc\" is not an integer.")));
    }
}
