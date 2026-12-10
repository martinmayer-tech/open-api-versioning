# Execution Plan - Rust axum versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Version:** 0.7.0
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
| [req-003-version-file-discovery.md](requirements/req-003-version-file-discovery.md) | A build script finds each version file, and one service reaches every version as router state |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of `src/` | 90% or more | `cargo llvm-cov --fail-under-lines 90` |
| NFR-003 | Security | Known vulnerable dependencies | 0 | A vulnerability scan in CI |

## API Summary

The full contract is in `src/rust-axum-versions/docs/openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/rust-axum-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | rust-axum-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[versions/v1.rs router]
    C -->|GET /api/v2| V2[versions/v2.rs router]
    B[build.rs] -->|lists v1.rs and v2.rs| A[versions::all]
    A -->|nest /api/v1| V1
    A -->|nest /api/v2| V2
    M[main.rs] -->|AppState with SeedUserService| V1
    M -->|AppState with SeedUserService| V2
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `tests/` and in-module tests in the crate. No repo test folder runs Rust | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/rust-axum-versions/Cargo.toml` | new | U1 |
| `src/rust-axum-versions/build.rs` | new | U1 |
| `src/rust-axum-versions/src/lib.rs` | new | U1 |
| `src/rust-axum-versions/src/users/` | new | U1 |
| `src/rust-axum-versions/src/main.rs` | new | U1 |
| `src/rust-axum-versions/src/versions/v1.rs` | new | U2 |
| `src/rust-axum-versions/src/versions/v2.rs` | new | U3 |
| `.github/workflows/rust-axum-versions.yml` | new | U4 |
| `product.yml` | 2e66536 | U1 |
| `docs/component-registry.md` | 2e66536 | U5 |
| `docs/dependency-graph.md` | 2e66536 | U5 |
| `docs/architecture-overview.md` | 2e66536 | U5 |
| `docs/api-index.md` | 2e66536 | U5 |
| `docs/decisions-index.md` | 2e66536 | U5 |

## Concurrency plan

Units: U1 crate, build script, app, users core, and binary. U2 v1 file. U3 v2 file. U4 CI job. U5 living docs. U6 convention and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `Cargo.toml`, `Cargo.lock`, `build.rs`, `src/lib.rs`, `src/app.rs`, `src/users/`, `src/versions/mod.rs`, `src/main.rs`, `product.yml` | 1 | Every later unit uses the app and the users core | build:target |
| U2 | U1 | `src/versions/v1.rs`, `tests/v1.rs` | 2 | none | build:target |
| U3 | U1 | `src/versions/v2.rs`, `tests/v2.rs` | 3 | U2 and U3 share the `target` build output | build:target |
| U4 | U1 | `.github/workflows/rust-axum-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `tests/convention.rs`, `tests/fixtures/`, `tests/live_server.rs` | 4 | It needs both versions and shares the build output | build:target, port:ephemeral |
| U5 | U2, U3 | `src/rust-axum-versions/README.md`, `src/rust-axum-versions/docs/`, `src/rust-axum-versions/component.yml`, `docs/` | 4 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | crates.io stays reachable from the build host and CI | No build, no tests |

## Open Questions

None.
