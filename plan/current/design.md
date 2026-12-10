# Design - 0000006-java-spring-versions

## Feature
- Problem: A developer needs a working Spring Boot example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: `src/` beside archive 0000005)
- Feature ID: 0000006-java-spring-versions
- Version: 0.6.0 (minor bump from 0.5.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a controller in package `apiversions.versions.vN`, so that the app serves `/api/vN/` with no edit to any other file
- Acceptance criteria confirmed: 5
- Constraints: no version package references another. Each version has its own package.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (Spring Boot console logging)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / Java 25 with Spring Boot 4.2 / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `java-spring-versions`: serves the users contract in v1 and v2 from one Spring Boot app
- Data ownership: `java-spring-versions` owns its in-memory user seed
- Deployment: one local JVM process (`./mvnw spring-boot:run`), bound to `127.0.0.1`
- API versioning: Spring Framework 7 reads the version from path segment 1 (`spring.mvc.apiversion.use.path-segment=1`). `VersionedHandlerMapping` reads `vN` from each controller's package `apiversions.versions.vN`. It prefixes `/api/v{version}`, sets version N, and registers N as supported. Each version package holds its own `UsersController` and response record. Spring injects one `UserService` bean, `SeedUserService`, by constructor. A test swaps it with `@MockitoBean` or a `@TestConfiguration` bean.
- Unknown version: an exception handler maps `InvalidApiVersionException` to 404 with an empty body.

## Component Paths
- src/java-spring-versions/
- docs/
- plan/
- .github/workflows/
- product.yml
- ravintio-overrides/library-standards/java/

## Scope
- In: v1 and v2 users endpoints, package-convention versioning, one Spring-managed service, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI, Actuator
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- Maven Central stays reachable from the build host and CI - impact if wrong: no build, no tests

## Risks
- The handler mapping subclass relies on Spring internals that a minor release may change. Likelihood medium, impact medium. Mitigation: a convention test checks every controller's version and path.
- The version parser accepts `v1.0` and `v01` as version 1. Likelihood high, impact low. Mitigation: record the aliases in the ADR and test one.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: spring-boot-starter-webmvc (runtime). spring-boot-starter-webmvc-test, JUnit Jupiter, JaCoCo (test). A vulnerability scan runs in CI.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-003 - version-package-routing | ravintio-implement | TDD loop for the handler mapping, the service bean, and the error bodies |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 01:58 PM UTC
