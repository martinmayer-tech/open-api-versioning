# Execution Plan - axum security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Version:** 0.21.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff` and a 64-byte echo cap |
| [req-002-local-and-bounded.md](requirements/req-002-local-and-bounded.md) | An address check, a host layer, a header timeout, and a connection cap |
| [req-003-safe-build-and-ci.md](requirements/req-003-safe-build-and-ci.md) | Strict discovery, misnamed file warnings, and a pinned weekly workflow |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% of lines | The `cargo llvm-cov` gate in CI |

## API Summary

The full contract is in `src/rust-axum-versions/docs/openapi-spec.yaml`. The users routes keep their shape. A long bad id gets a capped echo, and a foreign `Host` gets a 400.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/rust-axum-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | rust-axum-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|ADDR| M[main and check_addr]
    M --> S[serve with hyper limits]
    C[Client] --> S
    S --> H[Host layer]
    H --> A[app with nosniff]
    A --> V[Version routers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Echo cap | `src/users/tests.rs`, `tests/v2.rs`, and `tests/live_server.rs` assert the short `abc` message, still valid | U1 |
| `nosniff` | none found | U1 |
| Host layer | `tests/live_server.rs` sends `Host: 127.0.0.1:port`, still allowed. In-process tests skip `serve()` | U2 |
| Address check | `tests/live_server.rs` lines 123 to 125 test `listen_addr`, which stays | U2 |
| Discovery | `tests/convention.rs` reads real and scratch folders of regular files, still valid | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/rust-axum-versions/src/app.rs` | bdf8136 | U1 |
| `src/rust-axum-versions/src/users/mod.rs` | 31e5914 | U1 |
| `src/rust-axum-versions/tests/hardening.rs` | new | U1 |
| `src/rust-axum-versions/src/main.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/src/lib.rs` | bdf8136 | U2 |
| `src/rust-axum-versions/Cargo.toml` | bdf8136 | U2 |
| `src/rust-axum-versions/Cargo.lock` | bdf8136 | U2 |
| `src/rust-axum-versions/tests/local_only.rs` | new | U2 |
| `src/rust-axum-versions/build/discover.rs` | bdf8136 | U3 |
| `src/rust-axum-versions/build.rs` | 31e5914 | U3 |
| `src/rust-axum-versions/tests/convention.rs` | bdf8136 | U3 |
| `src/rust-axum-versions/tests/workflow.rs` | new | U3 |
| `.github/workflows/rust-axum-versions.yml` | 31e5914 | U3 |
| `src/rust-axum-versions/README.md` | bdf8136 | U4 |
| `src/rust-axum-versions/component.yml` | bdf8136 | U4 |
| `src/rust-axum-versions/docs/interface-contract.md` | bdf8136 | U4 |
| `src/rust-axum-versions/docs/openapi-spec.yaml` | bdf8136 | U4 |
| `src/rust-axum-versions/docs/dependencies.md` | bdf8136 | U4 |
| `src/rust-axum-versions/docs/risk.md` | 31e5914 | U4 |
| `src/rust-axum-versions/docs/scope.md` | bdf8136 | U4 |
| `src/rust-axum-versions/docs/test-coverage.md` | bdf8136 | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 local and bounded), U3 (REQ-003 safe build and CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app.rs`, `users/mod.rs`, their tests | 1 | One Cargo build output per batch | `target/` |
| U2 | U1 | `app.rs`, `main.rs`, `lib.rs`, `Cargo.toml`, `Cargo.lock`, their tests | 2 | Edits `app.rs`, which U1 changes | `target/` and `Cargo.lock` |
| U3 | U2 | `discover.rs`, `build.rs`, the workflow, their tests | 3 | Builds the crate that U2 changes | `target/` |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | crates.io stays reachable from CI | No build and no scan |

## Open Questions

None.
