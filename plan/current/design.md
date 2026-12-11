# Design - 0000028-dotnet-aspnet-security

## Feature
- Problem: The ASP.NET prototype leaves 6 security findings open, from an open bind address to a floating toolchain.
- Adoption mode: standard-iterative (signal: `src/dotnet-aspnet-versions` exists)
- Feature ID: 0000028-dotnet-aspnet-security
- Version: 0.19.0 (minor bump from 0.18.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get `nosniff`, no `Server` header, and a short error echo, so that the app exposes no extra surface
  - US-002: As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake
  - US-003: As a maintainer, I build on a pinned runner and SDK band, so that CI stays reproducible and gets servicing fixes
- Acceptance criteria confirmed: 8
- Constraints: the users contract stays unchanged. The `INVALID_ID` message keeps the rejected id up to 64 bytes.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The run applies the ADR-0029 baseline.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: C# on .NET 10 and ASP.NET Core 10, unchanged
- Components: `dotnet-aspnet-versions`: adds `nosniff`, drops `Server`, caps the echo, filters `Host`, checks the server addresses, and pins CI
- Data ownership: unchanged. `dotnet-aspnet-versions` owns its in-memory seed.
- Deployment: unchanged
- A middleware runs first and sets `X-Content-Type-Options: nosniff`. Kestrel sends no `Server` header.
- The `INVALID_ID` message quotes at most the first 64 UTF-8 bytes of the raw id, cut on a character boundary, then `...`.
- Host filtering allows `localhost`, `127.0.0.1`, and `[::1]` with any port, and refuses an empty `Host`.
- `LoopbackUrls` reads `urls`, `http_ports`, `https_ports`, and the Kestrel endpoints from configuration. `Program` exits with status 2 on any address that is not loopback.
- The workflow runs on `ubuntu-26.04` with SDK band `10.0.4xx`, checks it, and cancels off `main` only.

## Component Paths
- src/dotnet-aspnet-versions/
- .github/workflows/dotnet-aspnet-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 6 findings of backlog 0000021, tests, and docs
- Out: auth, rate limits, and any change to the users contract
- Deferred: none

## Assumptions
- NuGet stays reachable from CI - impact if wrong: no restore and no scan
- `setup-dotnet` serves the `10.0.4xx` band - impact if wrong: the job fails at set-up

## Risks
- A configuration source binds an address the check doesn't read. Likelihood low, impact medium. Mitigation: the check reads every key that the host and Kestrel read, and a test covers each.
- The host filter breaks the test server, which sends `Host: localhost`. Likelihood low, impact low. Mitigation: `localhost` stays allowed.

## Dependencies
- Upstream: none
- Downstream: rows 20 and 21 follow the same baseline
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for the headers and the echo cap |
| REQ-002 - local-only | ravintio-implement | TDD loop for the host filter and the address check |
| REQ-003 - pinned-ci | ravintio-implement | Workflow checked by a test that reads the file |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:21 AM UTC
