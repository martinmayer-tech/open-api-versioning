# Design - 0000015-java-spring-sunset

## Feature
- Problem: A client of the Spring Boot prototype gets no signal that v1 retires on a known date.
- Adoption mode: standard-iterative (signal: `src/java-spring-versions` exists)
- Feature ID: 0000015-java-spring-sunset
- Version: 0.13.0 (minor bump from 0.12.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates
  - US-002: As a developer, I declare a `VersionRetirement` bean in a version's own files, so that its responses carry the headers with no other edit
- Acceptance criteria confirmed: 4
- Constraints: no application file outside `src/main/java/apiversions/versions/v1/` names version 1. v2 responses stay unchanged.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The headers hold fixed dates and no request data.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: Java 25 with Spring Boot 4.2 and Spring Framework 7.1, tested with JUnit 5 and MockMvc (unchanged)
- Components: `java-spring-versions`: adds retirement headers to the versions that declare them
- Data ownership: unchanged. `java-spring-versions` owns its in-memory seed.
- Deployment: unchanged
- `apiversions/versions/Retirement.java` holds a `Retirement` record with both times and the two header values.
- `apiversions/versions/v1/V1Retirement.java` is a bean that implements `VersionRetirement`. The filter reads its version from the package, as `VersionedHandlerMapping` does for controllers.
- One servlet filter parses the version segment with the app's `ApiVersionStrategy`. It sets the headers before the dispatcher runs, so routing and error responses keep them.
- Header values follow ADR-0021: `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.

## Component Paths
- src/java-spring-versions/
- docs/
- plan/
- product.yml

## Scope
- In: the `Retirement` type, v1's `VersionRetirement` bean, the header step, tests, and docs
- Out: a `Link` header, a retirement notice page, removal of v1, and headers on v2
- Deferred: none

## Assumptions
- Maven Central stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- A clock-dependent test could break after the sunset date. Likelihood medium, impact low. Mitigation: tests pin the literal header values, not the current time.
- A loose path prefix match could give `/api/v10/` the v1 headers. Likelihood low, impact low. Mitigation: the prefix ends with a slash, and a test checks it.

## Dependencies
- Upstream: none
- Downstream: the later sunset rows reuse the header contract
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-retirement-headers | ravintio-implement | TDD loop for the headers on every v1 response |
| REQ-002 - retirement-by-convention | ravintio-implement | TDD loop for the `Retirement` type and its discovery |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 07:59 PM UTC
