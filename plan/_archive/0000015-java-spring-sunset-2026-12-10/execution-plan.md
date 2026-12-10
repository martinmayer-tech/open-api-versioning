# Execution Plan - Spring Boot sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000015-java-spring-sunset
**Version:** 0.13.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version declares a `VersionRetirement` bean, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage or more, enforced by the JaCoCo check in `mvnw verify` | `./mvnw verify` with JaCoCo 0.8.16 |

## API Summary

The full contract is in `src/java-spring-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/java-spring-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | java-spring-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|reads VersionRetirement beans| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| A new filter bean and a `VersionRetirement` bean join the context | `src/test/java/apiversions/users/ContainerTest.java` counts `UserService` beans only and keeps working | U2 |
| A new `V3Retirement` probe in `probe.versions.v3` | `src/test/java/apiversions/ConventionTest.java` counts handler methods only, so a plain bean does not change the count | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/java-spring-versions/src/main/java/apiversions/versions/Retirement.java` | new | U1 |
| `src/java-spring-versions/src/test/java/apiversions/versions/RetirementTest.java` | new | U1 |
| `src/java-spring-versions/src/main/java/apiversions/versions/VersionRetirement.java` | new | U2 |
| `src/java-spring-versions/src/main/java/apiversions/RetirementHeaderFilter.java` | new | U2 |
| `src/java-spring-versions/src/test/java/apiversions/RetirementHeaderFilterTest.java` | new | U2 |
| `src/java-spring-versions/src/main/java/apiversions/versions/v1/V1Retirement.java` | new | U2 |
| `src/java-spring-versions/src/test/java/probe/versions/v3/V3Retirement.java` | new | U2 |
| `src/java-spring-versions/src/test/java/apiversions/versions/RetirementHeaderTest.java` | new | U2 |
| `src/java-spring-versions/src/test/java/apiversions/system/LiveServerTest.java` | 2e66536 | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `src/main/java/apiversions/versions/Retirement.java`, `src/test/java/apiversions/versions/RetirementTest.java` | 1 | U2 needs the record | none |
| U2 | U1 | `src/main/java/apiversions/versions/VersionRetirement.java`, `src/main/java/apiversions/RetirementHeaderFilter.java`, `src/main/java/apiversions/versions/v1/V1Retirement.java`, `src/test/java/probe/versions/v3/V3Retirement.java`, `src/test/java/apiversions/versions/RetirementHeaderTest.java`, `src/test/java/apiversions/RetirementHeaderFilterTest.java`, `src/test/java/apiversions/system/LiveServerTest.java` | 2 | It needs U1 | `target/` |
| U3 | U2 | `src/java-spring-versions/docs/`, `README.md`, `component.yml`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md`, and `component.yml` and `docs/scope.md` of the five shipped components | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Maven Central stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
