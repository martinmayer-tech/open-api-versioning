# Execution Plan - Spring security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Version:** 0.20.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff` and a 64-byte echo cap |
| [req-002-local-only.md](requirements/req-002-local-only.md) | A host filter and an address check at start |
| [req-003-patched-ci.md](requirements/req-003-patched-ci.md) | Tomcat 11.0.30, a pinned and weekly workflow, and the full convention count |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing system test |
| NFR-002 | Quality | Test coverage | 90% of lines | The JaCoCo gate in `pom.xml` |

## API Summary

The full contract is in `src/java-spring-versions/docs/openapi-spec.yaml`. The users routes keep their shape. A long bad id gets a capped echo, and a foreign `Host` gets a 400.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/java-spring-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | java-spring-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|server.address| G[LoopbackGuard]
    G -->|LoopbackAddress| T[Tomcat]
    C[Client] --> F[LocalOnlyFilter]
    F --> R[RetirementHeaderFilter]
    R --> V[Versioned controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Echo cap | `UsersCoreTest.java`, `V1Test.java`, `V2Test.java`, and `LiveServerTest.java` assert the short `abc` message, still valid | U1 |
| `nosniff` | none found | U1 |
| Host filter | MockMvc tests and `LiveServerTest.java` send requests through the filter. The HTTP client sends `Host: 127.0.0.1`, still allowed | U2 |
| Address check | none found | U2 |
| Tomcat version | none found | U3 |
| Convention count | `ConventionTest.java` lines 68 to 82 | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/java-spring-versions/src/main/java/apiversions/LocalOnlyFilter.java` | new | U1 |
| `src/java-spring-versions/src/main/java/apiversions/users/ErrorBody.java` | 2e66536 | U1 |
| `src/java-spring-versions/src/test/java/apiversions/HardeningTest.java` | new | U1 |
| `src/java-spring-versions/src/main/java/apiversions/LoopbackAddress.java` | new | U2 |
| `src/java-spring-versions/src/main/java/apiversions/LoopbackGuard.java` | new | U2 |
| `src/java-spring-versions/src/main/java/apiversions/Application.java` | 2e66536 | U2 |
| `src/java-spring-versions/src/test/java/apiversions/LoopbackAddressTest.java` | new | U2 |
| `src/java-spring-versions/src/test/java/apiversions/system/StartCheckTest.java` | new | U2 |
| `src/java-spring-versions/pom.xml` | 4a2609f | U3 |
| `src/java-spring-versions/src/test/java/apiversions/ConventionTest.java` | 2e66536 | U3 |
| `src/java-spring-versions/src/test/java/apiversions/BuildTest.java` | new | U3 |
| `.github/workflows/java-spring-versions.yml` | 2e66536 | U3 |
| `src/java-spring-versions/README.md` | 4a2609f | U4 |
| `src/java-spring-versions/component.yml` | 4a2609f | U4 |
| `src/java-spring-versions/docs/interface-contract.md` | 4a2609f | U4 |
| `src/java-spring-versions/docs/openapi-spec.yaml` | 4a2609f | U4 |
| `src/java-spring-versions/docs/dependencies.md` | 2e66536 | U4 |
| `src/java-spring-versions/docs/risk.md` | 2e66536 | U4 |
| `src/java-spring-versions/docs/scope.md` | 4a2609f | U4 |
| `src/java-spring-versions/docs/test-coverage.md` | 4a2609f | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 local only), U3 (REQ-003 patched CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `LocalOnlyFilter.java`, `ErrorBody.java`, their tests | 1 | One Maven build output per batch | `target/` |
| U2 | U1 | `LoopbackAddress.java`, `LoopbackGuard.java`, `Application.java`, `LocalOnlyFilter.java`, their tests | 2 | Extends `LocalOnlyFilter.java`, which U1 writes | `target/` |
| U3 | U2 | `pom.xml`, the workflow, `ConventionTest.java`, `BuildTest.java` | 3 | Builds the test tree that U2 extends | `target/` |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Maven Central stays reachable from CI | No build and no scan |

## Open Questions

None.
