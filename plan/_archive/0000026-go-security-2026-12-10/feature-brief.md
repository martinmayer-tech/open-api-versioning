---
title: "Feature Brief - Go security findings"
summary: "The Go prototype closes the 7 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.17.0"
---
# Feature Brief - Go security findings

**Feature ID:** 0000026-go-security

## Business Goal

Leave the Go prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface | must-have | 1 |
| Loopback bind | As a developer, I start the server bound to loopback only, so that I can't expose it by mistake | must-have | 1 |
| Pinned CI | As a maintainer, I build on a pinned runner and Go release, so that CI stays reproducible | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | Unit and system tests pass in CI, and `govulncheck` passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| go-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | go-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | Go 1.27.0 |
| Runtime | Go binary |
| Framework | standard library `net/http` |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | `go test` |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `nosniff` on every response and a 64-byte cap on the echoed id.
- A loopback check on `ADDR` before the server listens.
- A pinned runner, a pinned Go release, and a concurrency group that spares `main`.

### Out of Scope
- Auth and rate limits (ADR-0004).
- An opt-in for a LAN bind.
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing system test |
| Test coverage | 90% of statements in `internal/` | `go tool cover` |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- The Go module proxy stays reachable from CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets the user with `nosniff`.

**First-run path:**
> A developer runs the server with no `ADDR`, and it listens on `127.0.0.1:8080`.

**Error / sad path:**
> `ADDR=0.0.0.0:8080` exits with status 2. A 200-byte id gets a 400 that quotes 64 bytes.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] Every response carries `nosniff`, the mux 404 included.
- [ ] The `INVALID_ID` message quotes at most 64 bytes of the id.
- [ ] The server refuses a non-loopback `ADDR` with exit status 2.
- [ ] CI runs on a pinned image and Go release.
