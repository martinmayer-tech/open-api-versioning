# Execution Plan - Java Spring Boot versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Version:** 0.6.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-users-endpoint.md](requirements/req-001-v1-users-endpoint.md) | v1 users endpoint returns `id` and `name` |
| [req-002-v2-users-endpoint.md](requirements/req-002-v2-users-endpoint.md) | v2 users endpoint returns `id`, `givenName`, and `familyName` |
| [req-003-version-package-routing.md](requirements/req-003-version-package-routing.md) | Version controllers route by package convention and share one Spring-managed service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of `src/main/java` | 90% or more | JaCoCo `check` goal in `mvn verify` |
| NFR-003 | Security | Known vulnerable dependencies | 0 | A vulnerability scan in CI |

## API Summary

The full contract is in `src/java-spring-versions/docs/openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/java-spring-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | java-spring-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[versions.v1 UsersController]
    C -->|GET /api/v2| V2[versions.v2 UsersController]
    H[VersionedHandlerMapping] -->|version 1| V1
    H -->|version 2| V2
    K[Spring context] -->|injects UserService| V1
    K -->|injects UserService| V2
    K -->|creates| S[SeedUserService]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/test/java` holds every test. No repo test folder runs Java | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/java-spring-versions/pom.xml` | new | U1 |
| `src/java-spring-versions/mvnw` | new | U1 |
| `src/java-spring-versions/src/main/java/apiversions/` | new | U1 |
| `src/java-spring-versions/src/main/resources/application.properties` | new | U1 |
| `src/java-spring-versions/src/main/java/apiversions/versions/v1/` | new | U2 |
| `src/java-spring-versions/src/main/java/apiversions/versions/v2/` | new | U3 |
| `.github/workflows/java-spring-versions.yml` | new | U4 |
| `product.yml` | 0700b5c | U1 |
| `docs/component-registry.md` | 0700b5c | U5 |
| `docs/dependency-graph.md` | 0700b5c | U5 |
| `docs/architecture-overview.md` | 0700b5c | U5 |
| `docs/api-index.md` | 0700b5c | U5 |
| `docs/decisions-index.md` | 0700b5c | U5 |

## Concurrency plan

Units: U1 build, users core, handler mapping, and error handling. U2 v1 package. U3 v2 package. U4 CI job. U5 living docs. U6 convention and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `pom.xml`, `mvnw`, `.mvn/`, `src/main/java/apiversions/*.java`, `src/main/java/apiversions/users/`, `src/main/resources/`, `src/test/java/apiversions/users/`, `product.yml` | 1 | Every later unit uses the handler mapping and the users core | build:target |
| U2 | U1 | `src/main/java/apiversions/versions/v1/`, `src/test/java/apiversions/versions/V1Test.java` | 2 | none | build:target |
| U3 | U1 | `src/main/java/apiversions/versions/v2/`, `src/test/java/apiversions/versions/V2Test.java` | 3 | U2 and U3 share the `target` build output | build:target |
| U4 | U1 | `.github/workflows/java-spring-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `src/test/java/apiversions/ConventionTest.java`, `src/test/java/probe/`, `src/test/java/apiversions/system/` | 4 | It needs both versions and shares the build output | build:target, port:ephemeral |
| U5 | U2, U3 | `src/java-spring-versions/README.md`, `src/java-spring-versions/docs/`, `src/java-spring-versions/component.yml`, `docs/` | 4 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Maven Central stays reachable from the build host and CI | No build, no tests |

## Open Questions

None.
