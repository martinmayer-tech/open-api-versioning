# Execution Plan - Go sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Version:** 0.10.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version calls `versions.Retire`, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% statement coverage or more for `internal/` | `go test -coverpkg=./internal/... ./...` |

## API Summary

The full contract is in `src/go-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/go-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | go-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|reads versions.Retire| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `app.NewWith` joins `app.NewFrom`, which keeps its signature | `internal/app/app_test.go` calls `NewFrom` and `New` and keeps working | U2 |
| v1 `init()` gains a `versions.Retire` call | `internal/versions/registry_test.go` uses its own `Registry` values and keeps working | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/go-versions/internal/versions/retirement.go` | new | U1 |
| `src/go-versions/internal/versions/retirement_test.go` | new | U1 |
| `src/go-versions/internal/versions/v1/v1.go` | e042190 | U2 |
| `src/go-versions/internal/versions/v1/v1_test.go` | e042190 | U2 |
| `src/go-versions/internal/app/app.go` | e042190 | U2 |
| `src/go-versions/internal/app/app_test.go` | e042190 | U2 |
| `src/go-versions/test/system/system_test.go` | e042190 | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `internal/versions/retirement.go`, `internal/versions/retirement_test.go` | 1 | U2 needs the type | none |
| U2 | U1 | `internal/versions/v1/v1.go`, `internal/versions/v1/v1_test.go`, `internal/app/app.go`, `internal/app/app_test.go`, `test/system/system_test.go` | 2 | It needs U1 | none |
| U3 | U2 | `src/go-versions/docs/`, `README.md`, `component.yml`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md` | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The Go module proxy stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
