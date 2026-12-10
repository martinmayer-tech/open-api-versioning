# Execution Plan - Go versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-go-versions
**Version:** 0.3.0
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
| [req-003-version-self-registration.md](requirements/req-003-version-self-registration.md) | Version packages register themselves and share one injected service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Statement coverage of `internal/` | 90% or more | `go test -coverpkg=./internal/... ./...` |
| NFR-003 | Security | Known vulnerabilities in reachable code | 0 | `govulncheck ./...` in P3 and in CI |

## API Summary

The full contract is in `src/go-versions/docs/openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/go-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | go-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[versions/v1 handler]
    C -->|GET /api/v2| V2[versions/v2 handler]
    G[all_gen.go] -->|blank import| V1
    G -->|blank import| V2
    V1 -->|init: Register| R[versions registry]
    V2 -->|init: Register| R
    A[app.New] -->|reads| R
    A -->|passes users.Service| V1
    A -->|passes users.Service| V2
    V1 --> S[users.SeedStore]
    V2 --> S
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `go test ./...` finds every `*_test.go` file, no runner config | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/go-versions/go.mod` | new | U1 |
| `src/go-versions/cmd/server/main.go` | new | U1 |
| `src/go-versions/internal/users/` | new | U1 |
| `src/go-versions/internal/versions/registry.go` | new | U1 |
| `src/go-versions/internal/app/` | new | U1 |
| `src/go-versions/internal/genversions/` | new | U1 |
| `src/go-versions/cmd/genversions/` | new | U1 |
| `src/go-versions/internal/versions/all/` | new | U1 |
| `src/go-versions/internal/versions/v1/` | new | U2 |
| `src/go-versions/internal/versions/v2/` | new | U3 |
| `.github/workflows/go-versions.yml` | new | U4 |
| `product.yml` | e845722 | U1 |
| `docs/component-registry.md` | e845722 | U5 |
| `docs/dependency-graph.md` | e845722 | U5 |
| `docs/architecture-overview.md` | e845722 | U5 |
| `docs/api-index.md` | e845722 | U5 |
| `docs/decisions-index.md` | e845722 | U5 |
| `docs/manifest/README.md` | 4b61509 | U5 |

## Concurrency plan

Units: U1 users core, registry, generator, app builder, and server. U2 v1 package. U3 v2 package. U4 CI job. U5 living docs. U6 registration and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `go.mod`, `cmd/server/`, `internal/users/`, `internal/versions/registry.go`, `internal/app/`, `internal/genversions/`, `cmd/genversions/`, `internal/versions/all/`, `product.yml` | 1 | Every later unit imports the registry and the users core | none |
| U2 | U1 | `internal/versions/v1/` | 2 | none | none |
| U3 | U1 | `internal/versions/v2/` | 2 | none | none |
| U4 | U1 | `.github/workflows/go-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `internal/versions/all/` regenerated, `test/system/` | 3 | none | port:ephemeral |
| U5 | U2, U3 | `src/go-versions/README.md`, `src/go-versions/docs/`, `src/go-versions/component.yml`, `docs/` | 3 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The Go module proxy stays reachable from CI for `govulncheck` | No vulnerability scan in CI |

## Open Questions

None.
