---
title: "Feature Brief - Rust axum code improvement"
summary: "Resolve each finding of backlog entry 0000050 for the axum prototype under ADR-0038."
status: "approved"
version: "0.30.0"
---
# Feature Brief - Rust axum code improvement

**Feature ID:** 0000042-rust-axum-improvement

## Business Goal

The review found no test for the connection cap and some untested error paths in the axum prototype. Discovery added three gaps:
- The host 400 has no JSON body.
- A misnamed version file only warns.
- The isolation test misses `use super::v2;`.

This row closes all 8 findings of entry 0000050 under ADR-0038, test-first. The prototype keeps its proof of all three guard kinds, now with a loud bad-name failure.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Host rule | As a maintainer, I see a foreign `Host` get a JSON 400 with a port from 1 to 65535, so that every prototype answers alike | must-have | 1 |
| Guards | As a maintainer, I see a misnamed version file stop the build and a test catch any version that names another | must-have | 1 |
| Server tests | As a maintainer, I rely on tests for the connection cap, the bind failure, and the default timeout | should-have | 1 |
| Hygiene | As a maintainer, I read current docs, a test-only `serde_json`, and `main`-only CI | should-have | 1 |

## Pulled-in backlog entry 0000050

| Finding | Severity | Decision |
|---------|----------|----------|
| RS-01 `serde_json` in runtime dependencies | low | Fix: move it to `[dev-dependencies]` |
| RS-02 stale coverage doc | low | Fix: the measured figures |
| RS-03 untested connection cap | low | Fix: `serve_with` takes the cap, and a test holds a small cap full |
| RS-04 untested error paths | low | Fix: tests for the bind failure and the default wrapper. Accept: the accept-error retry stays untested |
| RS-05 port above 65535 | info | Fix: a port from 1 to 65535 with no leading zero |
| RS-06 one message for every path rejection | info | Fix: a comment ties the message to the single-segment routes |
| RS-07 duplicated temp helper that leaves folders | info | Fix: one helper in `tests/common` that removes its folder on drop |
| RS-08 `master` trigger | info | Fix: `main` only (ADR-0038) |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| rust-axum-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | rust-axum-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | rust-axum-versions | REST | `docs/interface-contract.md`, plus the JSON host 400 |

## Stack

| Concern | Decision |
|---------|----------|
| Language | Rust 1.100, edition 2024 |
| Runtime | tokio with hyper 1 |
| Framework | axum 0.8 |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | cargo test with cargo-llvm-cov |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: the build mounts `v1` and `v2` and stops on a file such as `v01.rs`.
3. Error path: a foreign host gets a JSON 400. A taken port makes the binary exit 1.
4. Cross-session continuity: no state. Each fix commits with its test.
