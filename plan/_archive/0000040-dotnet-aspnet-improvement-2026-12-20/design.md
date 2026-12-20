# Design - 0000040-dotnet-aspnet-improvement

## Feature
- Problem: a bad retirement declaration breaks every request instead of the start. The host allowlist is mutable, and its 400 is an HTML page.
- Adoption mode: standard-iterative (signal: 27 archived runs beside eight components)
- Feature ID: 0000040-dotnet-aspnet-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see start-up fail on a bad retirement or a misnamed version namespace.
  - US-002: As a maintainer, I see a foreign `Host` get a JSON 400 from a read-only allowlist.
  - US-003: As a maintainer, I rely on a test that proves each version uses no other, and on tests for each bind-check input.
  - US-004: As a maintainer, I read current docs, `main`-only CI, and a pinned package source.
- Acceptance criteria confirmed: 10
- Constraints: the users contract keeps its shape. The JSON host 400 joins it. ADR-0004, ADR-0029, ADR-0034, ADR-0038, and ADR-0040 apply.
- Integrations: none

## Architecture Layer
- Latency target: unchanged from the current system tests
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]`, with a JSON 400 and `nosniff`. The framework host filter stays behind it. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: line coverage of `Api` at 100%, branch coverage at 100%, with a clean build, format check, and vulnerable-package scan.

## Engineering Layer
- Stack: C# on .NET 10, ASP.NET Core, Asp.Versioning, xUnit on Microsoft.Testing.Platform, no package added.
- Components: dotnet-aspnet-versions, which serves the users API in v1 and v2.
- Data ownership: dotnet-aspnet-versions owns its in-memory seed users.
- Deployment: local process on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: the start-up unit and the host unit share `AppSetup.cs`, so they run as one unit. The tests and hygiene unit runs beside it, then docs.

## Component Paths
- src/dotnet-aspnet-versions/
- .github/workflows/dotnet-aspnet-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 9 findings of entry 0000048, an isolation test, a bad-name check, and a convention test with no fixed action count.
- Out: other components, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- A component `nuget.config` with `<clear/>` restores the same lock files in CI - impact if wrong: CI restore fails until the config names the source key.

## Risks
- Start-up checks reject a test fixture such as `Fixtures/V3` (likelihood medium, impact low): the check applies only to the `Api.Versions` namespace.
- The JSON host 400 changes the body a client sees (likelihood low, impact low): the contract sets only the status today.

## Dependencies
- Upstream: row 26 merged.
- Downstream: row 31 refreshes the ASP.NET Core guard evidence.
- Approved dependencies: none added.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - checked-start-up | ravintio-implement | Start-up checks with tests |
| REQ-002 - host-rule | ravintio-implement | Middleware and allowlist with tests |
| REQ-003 - isolation-and-tests | ravintio-implement | Isolation test and bind-check cases |
| REQ-004 - hygiene | ravintio-implement | CI, package source, and docs |

## Repo Instructions
None

## Version
- 0.28.0 (minor bump from 0.27.0)

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 08:48 PM UTC
