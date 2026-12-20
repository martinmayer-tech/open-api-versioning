# Execution Plan - Rust axum code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Version:** 0.30.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-host-rule.md](requirements/req-001-host-rule.md) | A foreign host gets a JSON 400 on every request form, with a port from 1 to 65535. |
| [req-002-guards.md](requirements/req-002-guards.md) | A misnamed version file stops the build, and a test catches any version file that names another. |
| [req-003-server-tests.md](requirements/req-003-server-tests.md) | Tests cover the connection cap, the bind failure, and the default timeout wrapper. |
| [req-004-hygiene.md](requirements/req-004-hygiene.md) | CI runs on main only, `serde_json` is a test dependency, and the docs match the build. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | llvm-cov line coverage | 96% or more (lowered from 97% in P2, see design) | `cargo llvm-cov --locked` |
| NFR-002 | Security | Known vulnerabilities | none | CI OSV scan of `Cargo.lock` |
| NFR-003 | Performance | Live server p95 latency | unchanged | `tests/live_server.rs` |

## API Summary

No endpoint changes. A foreign host gets a JSON 400 on every path.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | JSON 400 for a foreign host | REQ-001 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | rust-axum-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> H[hyper with header timeout and cap]
    H --> L[local_only]
    L --> R[with_retirements]
    R --> V[Version routers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Host layer, server, main | `tests/local_only.rs`, `tests/hardening.rs`, `tests/live_server.rs` | U1 |
| Build script, isolation, workflow | `tests/convention.rs`, `tests/discovery_safety.rs`, `tests/workflow.rs`, `tests/common/mod.rs` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/rust-axum-versions/src/app.rs` | 26c148f | U1 |
| `src/rust-axum-versions/src/main.rs` | 26c148f | U1 |
| `src/rust-axum-versions/src/users/mod.rs` | 26c148f | U1 |
| `src/rust-axum-versions/Cargo.toml` | 26c148f | U1 |
| `src/rust-axum-versions/Cargo.lock` | 26c148f | U1 |
| `src/rust-axum-versions/tests/local_only.rs` | 26c148f | U1 |
| `src/rust-axum-versions/tests/hardening.rs` | 26c148f | U1 |
| `src/rust-axum-versions/build/discover.rs` | 26c148f | U2 |
| `src/rust-axum-versions/build.rs` | 26c148f | U2 |
| `src/rust-axum-versions/tests/convention.rs` | bdf8136 | U2 |
| `src/rust-axum-versions/tests/discovery_safety.rs` | 26c148f | U2 |
| `src/rust-axum-versions/tests/common/mod.rs` | 31e5914 | U2 |
| `src/rust-axum-versions/tests/workflow.rs` | 26c148f | U2 |
| `.github/workflows/rust-axum-versions.yml` | 26c148f | U2 |
| `src/rust-axum-versions/README.md` | 26c148f | U3 |
| `src/rust-axum-versions/docs/test-coverage.md` | 26c148f | U3 |
| `src/rust-axum-versions/docs/interface-contract.md` | 26c148f | U3 |
| `src/rust-axum-versions/docs/dependencies.md` | 26c148f | U3 |
| `src/rust-axum-versions/component.yml` | 26c148f | U3 |

## Concurrency plan

Units: U1 (REQ-001, REQ-003, REQ-004 dependency and comment), U2 (REQ-002, REQ-004 CI and test helper), U3 (component and living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `app.rs`, `main.rs`, `users/mod.rs`, `Cargo.toml`, `Cargo.lock`, host and server tests | 1 | none | a private copy with its own `target/` |
| U2 | none | `build/discover.rs`, `build.rs`, convention, discovery, workflow, and common tests, workflow | 1 | none | a second private copy with its own `target/` |
| U3 | U1, U2 | README, component docs, `component.yml`, `docs/` indexes | 2 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A test can fill a cap of two connections and see the third wait. | The test bounds the wait instead. |

## Open Questions

None.
