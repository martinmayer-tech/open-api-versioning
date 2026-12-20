package apiversions;

import org.springframework.http.ResponseEntity;
import org.springframework.web.accept.InvalidApiVersionException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Maps an unknown version to 404 with an empty body, as the shared contract asks. Spring raises the
 * same exception for a version segment that does not parse, an overflowing number included.
 */
@RestControllerAdvice
public class UnknownVersionAdvice {

    /** An unknown version returns 404 with an empty body. */
    @ExceptionHandler(InvalidApiVersionException.class)
    ResponseEntity<Void> unknownVersion() {
        return ResponseEntity.notFound().build();
    }
}
