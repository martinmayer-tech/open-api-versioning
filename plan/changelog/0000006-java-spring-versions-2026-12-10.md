# Changelog (0000006-java-spring-versions, 10 Dec 2026)

**Feature:** Java Spring Boot prototype
**Version:** 0.6.0
**PR:** [#7](https://github.com/martinmayer-tech/open-api-versioning/pull/7). The north-star skill sets the link in its post-merge commit

## What changed

- New component `src/java-spring-versions/`: one Spring Boot 4.2 app on Java 25 that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- Spring Framework 7 reads the version from path segment 1. `VersionedHandlerMapping` gives each controller in package `apiversions.versions.vN` the prefix `/api/v{version}` and version N. A new version needs only its own package.
- Spring injects one `UserService` bean, `SeedUserService`, into each version controller by constructor.
- Unit, MockMvc, convention, and live Tomcat tests. A JaCoCo gate needs 90% line coverage.
- A GitHub Actions job runs `./mvnw verify`. A second job scans a CycloneDX SBOM with OSV-Scanner.
- ADRs 0015, 0016, and 0017. Living docs now list six components.

## Why

The north star asks for prototypes in several languages that run major API versions in parallel by injection and convention. This prototype brings the shared users contract to Spring Boot.

## Deviations

- An unknown version returns 404 through an exception handler. Spring returns 400 by default.
- Spring's version parser serves v1 for aliases such as `v1.0` and `v-1`. ADR-0015 and R-002 record them.
- The baseline command unsets `JAVA_HOME`, because the session sets it to JDK 21.

## Validation results

- 178 tests pass across six components in a clean clone. JaCoCo covers 51 of 53 lines.
- Live HTTP checks verified 8 of 9 acceptance criteria, including a temporary `v3` package. The bean swap criterion has only a test observation.
- Security review: no critical or high finding. Three medium findings stay open for a local prototype.

## Skipped phases

None.
