---
title: "Feature Brief - ASP.NET security findings"
summary: "The ASP.NET prototype closes the 6 open findings of its security review under the ADR-0029 baseline."
status: "approved"
version: "0.19.0"
---
# Feature Brief - ASP.NET security findings

**Feature ID:** 0000028-dotnet-aspnet-security

## Business Goal

Leave the ASP.NET prototype with no open security finding. Each finding ends fixed, or accepted in the row's ADR with a reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Reduced surface | As an API client, I get `nosniff`, no `Server` header, and a short error echo, so that the app exposes no extra surface | must-have | 1 |
| Local only | As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake | must-have | 1 |
| Pinned CI | As a maintainer, I build on a pinned runner and SDK band, so that CI stays reproducible and gets servicing fixes | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All | `dotnet test` passes in CI, and the vulnerability scan passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| dotnet-aspnet-versions | microservice | existing | Serve the users routes with the ADR-0029 baseline |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | dotnet-aspnet-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | C# |
| Runtime | .NET 10 |
| Framework | ASP.NET Core 10 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | xUnit v3 |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `nosniff` on every response, no `Server` header, and a 64-byte cap on the echoed id.
- A host filter that allows `localhost`, `127.0.0.1`, and `[::1]` only.
- A start check that refuses a server address that is not loopback.
- A pinned runner and SDK band, and a concurrency group that spares `main`.

### Out of Scope
- Auth and rate limits (ADR-0004).
- Any change to the users contract.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | The existing system test |
| Test coverage | 90% of lines | The coverage gate in `Api.Tests.csproj` |

## Constraints and Assumptions

### Constraints
- The users contract stays unchanged.
- The run follows ADR-0029.

### Assumptions
- NuGet and the .NET release feed stay reachable from CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` with `Host: localhost` and gets the user with `nosniff` and no `Server` header.

**First-run path:**
> A developer runs `dotnet run --project Api`, and it listens on `localhost:5000`.

**Error / sad path:**
> `--urls http://0.0.0.0:5055` exits with status 2. `Host: evil.example` gets a 400. A 200-byte id gets a 400 that quotes 64 bytes.

**Cross-session continuity:**
> Not applicable. The app holds no state between runs.

## Acceptance Criteria

- [ ] Every response carries `nosniff` and no `Server` header.
- [ ] The `INVALID_ID` message quotes at most 64 bytes of the id.
- [ ] A foreign or empty `Host` gets a 400.
- [ ] The app refuses a server address that is not loopback with exit status 2.
- [ ] CI runs on a pinned image and SDK band.
