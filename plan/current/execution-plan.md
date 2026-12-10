# Execution Plan - Go security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Version:** 0.17.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff` everywhere and a 64-byte echo cap |
| [req-002-loopback-bind.md](requirements/req-002-loopback-bind.md) | `ListenAddr` and the exit in `cmd/server` |
| [req-003-pinned-ci.md](requirements/req-003-pinned-ci.md) | A pinned runner and Go release |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing system test |
| NFR-002 | Quality | Test coverage | 90% of statements in `internal/` | `go tool cover` |

## API Summary

The full contract is in `src/go-versions/docs/openapi-spec.yaml`. The users routes keep their shape. A long bad id gets a capped echo.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/go-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | go-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|ADDR| M[cmd/server]
    M -->|ListenAddr| A[app]
    C[Client] --> N[nosniff wrapper]
    N --> X[ServeMux]
    X --> V[v1 and v2 handlers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Echo cap | `test/system/system_test.go` and `internal/users/users_test.go` assert the short `abc` message, still valid | U1 |
| `nosniff` | none found | U1 |
| Bind check | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/go-versions/internal/app/app.go` | a49f1bf | U1 |
| `src/go-versions/internal/app/app_test.go` | a49f1bf | U1 |
| `src/go-versions/internal/users/users.go` | e042190 | U1 |
| `src/go-versions/internal/users/users_test.go` | e042190 | U1 |
| `src/go-versions/internal/app/listen.go` | new | U2 |
| `src/go-versions/internal/app/listen_test.go` | new | U2 |
| `src/go-versions/cmd/server/main.go` | e042190 | U2 |
| `src/go-versions/test/system/server_test.go` | new | U2 |
| `src/go-versions/test/system/ci_test.go` | new | U3 |
| `.github/workflows/go-versions.yml` | e042190 | U3 |
| `src/go-versions/README.md` | a49f1bf | U4 |
| `src/go-versions/component.yml` | 4a2609f | U4 |
| `src/go-versions/docs/interface-contract.md` | a49f1bf | U4 |
| `src/go-versions/docs/openapi-spec.yaml` | a49f1bf | U4 |
| `src/go-versions/docs/dependencies.md` | e042190 | U4 |
| `src/go-versions/docs/risk.md` | e042190 | U4 |
| `src/go-versions/docs/scope.md` | 4a2609f | U4 |
| `src/go-versions/docs/test-coverage.md` | a49f1bf | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 loopback bind), U3 (REQ-003 pinned CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app.go`, `users.go`, their tests | 1 | One Go build cache per batch | Go build cache |
| U2 | U1 | `listen.go`, `cmd/server`, system test | 2 | Edits the `app` package that U1 changes | Go build cache |
| U3 | U2 | The workflow, CI test | 3 | Adds a test to the `system` package that U2 edits | Go build cache |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The Go module proxy stays reachable from CI | No `govulncheck` run |

## Open Questions

None.
