# Execution Plan - Go code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Version:** 0.27.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-host-allowlist.md](requirements/req-001-host-allowlist.md) | The app answers 400 to a request whose host is not a loopback name, and keeps its headers on the refusal. |
| [req-002-strict-ids-and-server-limits.md](requirements/req-002-strict-ids-and-server-limits.md) | An id is 1 to 2147483647 with no sign or leading zero, and the server bounds each connection. |
| [req-003-safe-registration.md](requirements/req-003-safe-registration.md) | Start-up fails on a retirement for an unknown version, and the name rule refuses v0 and v01. |
| [req-004-isolation-and-hygiene.md](requirements/req-004-isolation-and-hygiene.md) | A test proves each version package imports no other, CI runs on main only, and both commands have tests. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | Statement coverage of `internal/` | 100% | `go test -coverpkg=./internal/...` in CI, gate at 90% |
| NFR-002 | Quality | Static checks | `gofmt -l` empty, `go vet` clean | CI steps |
| NFR-003 | Performance | Live server p95 latency | Under 50 ms | `test/system` |

## API Summary

No endpoint changes. A foreign host gets 400 on every path. A non-canonical id gets the `INVALID_ID` 400 with a range message.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | 400 for a foreign host | REQ-001 |
| GET | /api/vN/users/{id} | 400 for a non-canonical id | REQ-002 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | go-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> N[nosniff]
    N --> H[Host check]
    H --> M[Mux]
    M --> R[Retirement headers]
    R --> V[Version handlers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Handler wrapper and id parser | `internal/app/hardening_test.go`, `internal/app/app_test.go`, `internal/users/users_test.go`, `test/system/system_test.go` | U1 |
| Registry, generator, workflow | `internal/versions/registry_test.go`, `internal/genversions/genversions_test.go`, `test/system/ci_test.go` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/go-versions/internal/app/app.go` | 829a242 | U1 |
| `src/go-versions/internal/app/server.go` | new | U1 |
| `src/go-versions/internal/app/hardening_test.go` | 829a242 | U1 |
| `src/go-versions/internal/users/users.go` | 829a242 | U1 |
| `src/go-versions/internal/users/users_test.go` | 829a242 | U1 |
| `src/go-versions/cmd/server/main.go` | 829a242 | U1 |
| `src/go-versions/internal/versions/registry.go` | e042190 | U2 |
| `src/go-versions/internal/versions/registry_test.go` | e042190 | U2 |
| `src/go-versions/internal/versions/isolation_test.go` | new | U2 |
| `src/go-versions/internal/genversions/genversions.go` | e042190 | U2 |
| `src/go-versions/cmd/genversions/main.go` | e042190 | U2 |
| `.github/workflows/go-versions.yml` | 829a242 | U2 |
| `src/go-versions/test/system/ci_test.go` | 829a242 | U2 |
| `src/go-versions/README.md` | 829a242 | U3 |
| `src/go-versions/docs/interface-contract.md` | 829a242 | U3 |
| `src/go-versions/component.yml` | 829a242 | U3 |

## Concurrency plan

Units: U1 (REQ-001, REQ-002, and the REQ-003 wiring check in app.go), U2 (REQ-003 name rule and REQ-004), U3 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `internal/app`, `internal/users`, `cmd/server`, `test/system/system_test.go` | 1 | - | none |
| U2 | none | `internal/versions`, `internal/genversions`, `cmd/genversions`, workflow, `test/system/ci_test.go` | 1 | - | Go build cache, read-only |
| U3 | U1, U2 | README, component docs, `component.yml`, `docs/` indexes | 2 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `go list -deps` runs offline for a module with no dependency. | The isolation test needs a `go/parser` walk instead. |

## Open Questions

None.
