package apiversions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import org.springframework.boot.webmvc.test.autoconfigure.MockMvcBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Gives every MockMvc request {@code Host: localhost}, as a real client sends. MockMvc sends no
 * {@code Host} by default, and {@link LocalOnlyFilter} refuses a request without one. It lives in the
 * test sources, so only test contexts scan it. {@code LocalHostTest} covers the filter over TCP.
 */
@Configuration(proxyBeanMethods = false)
class LocalHostMockMvc {

    @Bean
    MockMvcBuilderCustomizer localHost() {
        return builder -> builder.defaultRequest(get("/").header("Host", "localhost"));
    }
}
