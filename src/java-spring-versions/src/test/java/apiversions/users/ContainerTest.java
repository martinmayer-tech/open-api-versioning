package apiversions.users;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;

// Covers REQ-003 AC-3 at container level.
@SpringBootTest
class ContainerTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void contextHoldsOneSeedService() {
        assertThat(context.getBeansOfType(UserService.class)).hasSize(1);
        assertThat(context.getBean(UserService.class)).isInstanceOf(SeedUserService.class);
    }
}
