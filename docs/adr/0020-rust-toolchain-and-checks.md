---
title: "ADR 0020: Rust toolchain and CI checks for the axum prototype"
summary: "The axum prototype targets Rust 1.100 stable on edition 2024, gates line coverage with cargo-llvm-cov, and scans Cargo.lock with OSV-Scanner."
status: "accepted"
component: "rust-axum-versions"
version: "0.7.0"
---
# ADR-0020 - Rust toolchain and CI checks for the axum prototype

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Component:** rust-axum-versions
**Decided by:** agent
**Date:** 2026-12-10T14:22:49Z

## Context

Every earlier prototype runs a format check, a lint, a coverage gate, and a known-vulnerability scan in CI. The pack holds no Rust library standards yet.

## Decision

- The crate uses edition 2024 and `rust-version = "1.100"`, the current stable release.
- CI runs `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings`.
- `cargo llvm-cov --fail-under-lines 90` runs the tests and fails below 90% line coverage.
- OSV-Scanner checks `Cargo.lock`, as ADR-0017 set for Java. Any known vulnerability fails the job.
- The scan runs in CI only, because the build host cannot reach the OSV API.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `cargo audit` | The Rust community tool | Needs a clone of the advisory database at each run | OSV-Scanner reads the same RustSec data and matches ADR-0017 |
| `cargo tarpaulin` | Long-standing coverage tool | Linux only, slower | `cargo-llvm-cov` uses the compiler's own coverage |
| Pin an older stable release | Wider runner support | Misses the current release | The north star prefers current versions |

## Affected Components

| Component | Impact |
|-----------|--------|
| rust-axum-versions | Owns `Cargo.toml`, `Cargo.lock`, and the CI workflow |

## Consequences

**Positive:**
- One scanner covers the Java and Rust prototypes.

**Negative:**
- The coverage tool needs the `llvm-tools` component on each host.

**Risks:**
- A crate gains a known vulnerability. The CI scan fails the job.

## Related ADRs

- ADR-0017 - related-to
