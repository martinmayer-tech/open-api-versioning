# Execution Plan - axum sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000016-rust-axum-sunset
**Version:** 0.14.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version declares `RETIREMENT`, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage or more, enforced by `cargo llvm-cov` in CI | `cargo llvm-cov` (ADR-0020) |

## API Summary

The full contract is in `src/rust-axum-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/rust-axum-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | rust-axum-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|reads RETIREMENT| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `render` in `build/discover.rs` writes `retirements()` too | `tests/convention.rs` checks two lines of the `render` output with `contains`, so an added function keeps it passing | U2 |
| `app()` wraps the router in a middleware | `tests/v1.rs`, `tests/v2.rs`, and `tests/convention.rs` call `app()` or `build_app` and assert status and body only | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/rust-axum-versions/src/retirement.rs` | new | U1 |
| `src/rust-axum-versions/src/lib.rs` | 31e5914 | U1 |
| `src/rust-axum-versions/Cargo.toml` | 31e5914 | U1 |
| `src/rust-axum-versions/Cargo.lock` | 31e5914 | U1 |
| `src/rust-axum-versions/tests/retirement.rs` | new | U1 |
| `src/rust-axum-versions/src/app.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/build/discover.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/src/versions/v1.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/tests/retirement_headers.rs` | new | U2 |
| `src/rust-axum-versions/tests/convention.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/tests/live_server.rs` | 31e5914 | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `src/retirement.rs`, `src/lib.rs`, `Cargo.toml`, `Cargo.lock`, `tests/retirement.rs` | 1 | U2 needs the type | `target/` |
| U2 | U1 | `src/app.rs`, `src/lib.rs`, `build/discover.rs`, `src/versions/v1.rs`, `tests/retirement_headers.rs`, `tests/convention.rs`, `tests/live_server.rs` | 2 | It needs U1 | `target/` |
| U3 | U2 | `src/rust-axum-versions/docs/`, `README.md`, `component.yml`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md`, the `Cargo.toml` and `Cargo.lock` version | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | crates.io stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
