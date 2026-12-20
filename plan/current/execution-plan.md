# Execution Plan - Java Spring Boot code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Version:** 0.29.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-safe-version-paths.md](requirements/req-001-safe-version-paths.md) | Any version segment gets the contract answer, and the retirement headers follow the path Spring routes on. |
| [req-002-host-rule.md](requirements/req-002-host-rule.md) | A foreign host gets a JSON 400 on every request form, with a port from 1 to 65535. |
| [req-003-guards-and-tests.md](requirements/req-003-guards-and-tests.md) | A test proves each version package uses no other, a bad package name stops start-up, and tests cover each start-up path. |
| [req-004-hygiene.md](requirements/req-004-hygiene.md) | CI runs on main only, and the coverage docs match the build. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | JaCoCo line coverage | 100% | `./mvnw verify` with the 90% gate |
| NFR-002 | Security | Known vulnerabilities | none | CI SBOM plus OSV scan |
| NFR-003 | Performance | Live server p95 latency | unchanged | `LiveServerTest` |

## API Summary

No endpoint changes. A foreign host gets a JSON 400 on every path. An overflowing version gets 404.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | JSON 400 for a foreign host | REQ-002 |
| GET | /api/v{huge}/users/{id} | 404 | REQ-001 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | java-spring-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> T[Tomcat]
    T --> L[LocalOnlyFilter]
    L --> R[RetirementHeaderFilter]
    R --> D[Dispatcher]
    D --> V[Version controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Filters and advice | `RetirementHeaderFilterTest.java`, `LocalHostTest.java`, `versions/RetirementHeaderTest.java`, `system/LiveServerTest.java` | U1 |
| Mapping, start-up, workflow | `ConventionTest.java`, `LoopbackAddressTest.java`, `BuildTest.java`, `system/StartCheckTest.java` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/java-spring-versions/src/main/java/apiversions/RetirementHeaderFilter.java` | 4a2609f | U1 |
| `src/java-spring-versions/src/main/java/apiversions/LocalOnlyFilter.java` | 1467c8d | U1 |
| `src/java-spring-versions/src/main/java/apiversions/WebConfig.java` | 2e66536 | U1 |
| `src/java-spring-versions/src/test/java/apiversions/RetirementHeaderFilterTest.java` | 4a2609f | U1 |
| `src/java-spring-versions/src/test/java/apiversions/LocalHostTest.java` | 1467c8d | U1 |
| `src/java-spring-versions/src/main/java/apiversions/VersionedHandlerMapping.java` | 2e66536 | U2 |
| `src/java-spring-versions/src/main/java/apiversions/Application.java` | 1467c8d | U2 |
| `src/java-spring-versions/src/main/java/apiversions/users/ErrorBody.java` | 1467c8d | U2 |
| `src/java-spring-versions/src/test/java/apiversions/ConventionTest.java` | 1467c8d | U2 |
| `src/java-spring-versions/src/test/java/apiversions/LoopbackAddressTest.java` | 1467c8d | U2 |
| `src/java-spring-versions/src/test/java/apiversions/BuildTest.java` | 1467c8d | U2 |
| `.github/workflows/java-spring-versions.yml` | 1467c8d | U2 |
| `src/java-spring-versions/README.md` | 1467c8d | U3 |
| `src/java-spring-versions/docs/test-coverage.md` | 1467c8d | U3 |
| `src/java-spring-versions/docs/interface-contract.md` | 1467c8d | U3 |
| `src/java-spring-versions/component.yml` | 1467c8d | U3 |

## Concurrency plan

Units: U1 (REQ-001, REQ-002), U2 (REQ-003, REQ-004 code and CI), U3 (component and living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | filters, `WebConfig.java`, a new advice class, filter and host tests | 1 | Maven writes one `target/` folder | `target/` |
| U2 | U1 | `VersionedHandlerMapping.java`, `Application.java`, `ErrorBody.java`, convention, address, build, and isolation tests, workflow | 2 | Maven writes one `target/` folder | `target/` |
| U3 | U1, U2 | README, component docs, `component.yml`, `docs/` indexes | 3 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A Tomcat setting or valve can send `OPTIONS *` through the filter chain. | ADR-0044 accepts the empty 200. |

## Open Questions

None.
