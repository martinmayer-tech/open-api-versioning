package apiversions;

import org.springframework.boot.webmvc.autoconfigure.WebMvcRegistrations;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseEntity;
import org.springframework.web.accept.InvalidApiVersionException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** Installs the package convention and maps an unknown version to 404, as the shared contract asks. */
@Configuration(proxyBeanMethods = false)
@RestControllerAdvice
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

    /** An unknown version returns 404 with an empty body. */
    @ExceptionHandler(InvalidApiVersionException.class)
    ResponseEntity<Void> unknownVersion() {
        return ResponseEntity.notFound().build();
    }
}
