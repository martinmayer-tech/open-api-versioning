package apiversions;

import org.springframework.boot.webmvc.autoconfigure.WebMvcRegistrations;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** Installs the package convention. {@link UnknownVersionAdvice} maps an unknown version to 404. */
@Configuration(proxyBeanMethods = false)
public class WebConfig {

    /** Replaces the default handler mapping with the package convention. */
    @Bean
    WebMvcRegistrations versionedRegistrations() {
        return new WebMvcRegistrations() {
            @Override
            public RequestMappingHandlerMapping getRequestMappingHandlerMapping() {
                return new VersionedHandlerMapping();
            }
        };
    }
}
