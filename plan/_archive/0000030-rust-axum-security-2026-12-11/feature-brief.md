---
title: "Feature Brief - axum security findings"
summary: "The axum prototype closes the 9 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.21.0"
---
# Feature Brief - axum security findings

**Feature ID:** 0000030-rust-axum-security

## Business Goal

Leave the axum prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get `nosniff` and a short error echo, so that the app exposes no extra surface | must-have | 1 |
| Local and bounded | As a developer, I run the app on loopback, safe from foreign hosts and slow clients, so that I avoid exposure | must-have | 1 |
| Safe build and CI | As a maintainer, I get a strict version discovery and a pinned weekly CI run, so that the build and the scan stay trustworthy | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | `cargo llvm-cov` and the OSV scan pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| rust-axum-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | rust-axum-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Rust 1.100 |
| Runtime | tokio |
| Framework | axum 0.8 on hyper 1 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | cargo test and cargo-llvm-cov |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `nosniff` on every response and a 64-byte cap on the echoed id.
- An address check at start, a host filter, a header read timeout, and a connection cap.
- Regular files only in version discovery, and a build warning for a misnamed version file.
- A pinned runner, a weekly scan, a cache that saves on `main` only, and a concurrency group that spares `main`.

### Out of Scope
- Auth and rate limits (ADR-0004).
- TLS and request logging.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing live server test |
| Test coverage | 90% of lines | The `cargo llvm-cov` gate |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- crates.io and the OSV API stay reachable from CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` with `Host: 127.0.0.1:8080` and gets the user with `nosniff`.

**First-run path:**
> A developer runs `cargo run`, and it listens on `127.0.0.1:8080`.

**Error / sad path:**
> `ADDR=0.0.0.0:8080` exits with status 2. `Host: evil.example` gets a 400. A client that sends half a header block loses its connection after the timeout.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] Every response carries `nosniff`, the host filter 400 included.
- [ ] The `INVALID_ID` message quotes at most 64 bytes of the id.
- [ ] A foreign, empty, or repeated `Host` gets a 400.
- [ ] The app refuses an `ADDR` that is not loopback with exit status 2.
- [ ] A slow header block loses its connection after the timeout.
- [ ] The build refuses a symlinked version file and warns on a misnamed one.
- [ ] CI uses a pinned image and a weekly scan.
