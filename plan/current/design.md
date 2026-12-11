# Design - 0000029-java-spring-security

## Feature
- Problem: The Spring prototype leaves 9 security findings open, from an open bind address to an old Tomcat.
- Adoption mode: standard-iterative (signal: `src/java-spring-versions` exists)
- Feature ID: 0000029-java-spring-security
- Version: 0.20.0 (minor bump from 0.19.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get `nosniff` and a short error echo, so that the app exposes no extra surface
  - US-002: As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake
  - US-003: As a maintainer, I build on a patched Tomcat, a pinned runner, and a weekly scan, so that CI catches new advisories
- Acceptance criteria confirmed: 8
- Constraints: the users contract stays unchanged. The `INVALID_ID` message keeps the rejected id up to 64 bytes.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The run applies the ADR-0029 baseline.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: Java 25, Spring Boot 4.2, and Tomcat 11.0.30
- Components: `java-spring-versions`: adds `nosniff`, caps the echo, filters `Host`, checks `server.address`, patches Tomcat, and pins CI
- Data ownership: unchanged. `java-spring-versions` owns its in-memory seed.
- Deployment: unchanged
- `LocalOnlyFilter` runs first. It sets `X-Content-Type-Options: nosniff`, then answers 400 unless `Host` is `localhost`, `127.0.0.1`, or `[::1]` with any port.
- The `INVALID_ID` message quotes at most the first 64 UTF-8 bytes of the raw id, cut on a character boundary, then `...`.
- A web server customizer refuses a `server.address` that is empty or not loopback. `Application.main` exits with status 2 on that refusal.
- `pom.xml` sets `tomcat.version` to 11.0.30.
- Both jobs run on `ubuntu-26.04` with Java 25 and check it. The workflow also runs weekly and cancels off `main` only.
- The convention test counts every handler that `versionOf` versions. The docs record the full alias rule.

## Component Paths
- src/java-spring-versions/
- .github/workflows/java-spring-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 9 findings of backlog 0000022, tests, and docs
- Out: auth, rate limits, a strict version parser, and any change to the users contract
- Deferred: none

## Assumptions
- Maven Central stays reachable from CI - impact if wrong: no build
- Spring Boot 4.2.0 runs on Tomcat 11.0.30 - impact if wrong: the tests fail at start

## Risks
- Tomcat 11.0.30 breaks a Spring Boot 4.2.0 feature. Likelihood low, impact medium. Mitigation: the full suite runs on it, and a patch release keeps the API.
- The exit check misses a startup path. Likelihood low, impact medium. Mitigation: a test runs the packaged app with `--server.address=0.0.0.0`.

## Dependencies
- Upstream: none
- Downstream: row 21 follows the same baseline
- Approved dependencies: Tomcat 11.0.30, a patch of a managed dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for `nosniff` and the echo cap |
| REQ-002 - local-only | ravintio-implement | TDD loop for the host filter and the address check |
| REQ-003 - patched-ci | ravintio-implement | Tests that read the POM and the workflow, and the convention count |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:32 AM UTC
