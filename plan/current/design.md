# Design - 0000041-java-spring-improvement

## Feature
- Problem: an overflowing version gets a 500, and encoded or dot-segment paths carry v1 headers. `OPTIONS *` skips the host rule.
- Adoption mode: standard-iterative (signal: 28 archived runs beside eight components)
- Feature ID: 0000041-java-spring-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see any version segment get the contract answer and the right headers.
  - US-002: As a maintainer, I see a foreign `Host` get a JSON 400 on every request form.
  - US-003: As a maintainer, I rely on an isolation test, a loud bad-name check, and tests for each start-up path.
  - US-004: As a maintainer, I read current docs and `main`-only CI.
- Acceptance criteria confirmed: 10
- Constraints: the users contract keeps its shape. The JSON host 400 joins it. ADR-0004, ADR-0015, ADR-0027, ADR-0035, ADR-0038, and ADR-0040 apply.
- Integrations: none

## Architecture Layer
- Latency target: unchanged from the current system tests
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]` with a port from 1 to 65535, a JSON 400, and `nosniff`. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: JaCoCo line coverage of 100%, with the 90% gate and the OSV scan clean.

## Engineering Layer
- Stack: Java 25, Spring Boot 4.2, Tomcat 11, JUnit with MockMvc, JaCoCo, no dependency added.
- Components: java-spring-versions, which serves the users API in v1 and v2.
- Data ownership: java-spring-versions owns its in-memory seed users.
- Deployment: local process on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: Maven writes one `target/` folder, so the code units run in sequence. The docs unit follows.

## Component Paths
- src/java-spring-versions/
- .github/workflows/java-spring-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 9 findings of entry 0000049, the `OPTIONS *` and dot-segment gaps, an isolation test, and a bad-name check.
- Out: other components, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- A Tomcat connector setting or a valve can send `OPTIONS *` through the filter chain - impact if wrong: ADR-0044 accepts the empty 200.

## Risks
- The JSON host 400 changes the body a client sees (likelihood low, impact low): the contract sets only the status today.
- A path-form change drops headers from a valid alias such as `v1.0` (likelihood medium, impact low): the alias tests stay in the suite.

## Dependencies
- Upstream: row 28 merged.
- Downstream: row 31 refreshes the Spring Boot guard evidence.
- Approved dependencies: none added.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - safe-version-paths | ravintio-implement | Filter fixes with tests |
| REQ-002 - host-rule | ravintio-implement | Filter and connector change with tests |
| REQ-003 - guards-and-tests | ravintio-implement | Isolation test, name check, start-up tests |
| REQ-004 - hygiene | ravintio-implement | CI and docs |

## Repo Instructions
None

## Version
- 0.29.0 (minor bump from 0.28.0)

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 09:13 PM UTC
