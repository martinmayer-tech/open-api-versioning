# Design - 0000005-dotnet-aspnet-versions

## Feature
- Problem: A developer needs a working ASP.NET Core example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: `src/` beside archive 0000004)
- Feature ID: 0000005-dotnet-aspnet-versions
- Version: 0.5.0 (minor bump from 0.4.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a controller in namespace `Api.Versions.VN`, so that the app serves `/api/vN/` with no edit to any other file
- Acceptance criteria confirmed: 5
- Constraints: no version namespace references another. Each version has its own folder and namespace.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (ASP.NET Core console logging)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / C# on .NET 10 with ASP.NET Core 10 / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `dotnet-aspnet-versions`: serves the users contract in v1 and v2 from one ASP.NET Core app
- Data ownership: `dotnet-aspnet-versions` owns its in-memory user seed
- Deployment: one local Kestrel process (`dotnet run --project Api`)
- API versioning: `Asp.Versioning.Mvc` reads the version from the URL segment `api/v{version:apiVersion}`. Its `VersionByNamespaceConvention` gives each controller the version that its namespace segment `VN` names. Each version folder `Api/Versions/VN/` holds its own `UsersController` and response record. `AppSetup` registers `IUserService` as a singleton `SeedUserService` in the built-in container. Each controller takes `IUserService` by constructor injection, so a test swaps it with `ConfigureTestServices`.

## Component Paths
- src/dotnet-aspnet-versions/
- docs/
- plan/
- .github/workflows/
- product.yml
- ravintio-overrides/library-standards/csharp/

## Scope
- In: v1 and v2 users endpoints, namespace-convention versioning, one container-registered service, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI, Swagger
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- NuGet stays reachable from the build host and CI - impact if wrong: no restore, no tests

## Risks
- The version parser accepts aliases such as `v1.0` and `V1`. Likelihood high, impact low. Mitigation: document the aliases in the ADR and test one.
- A controller placed in a namespace without a `VN` segment gets no version and no route. Likelihood low, impact low. Mitigation: a test asserts each controller under `Api.Versions` carries a version.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: Asp.Versioning.Mvc (runtime). xunit.v3, Microsoft.AspNetCore.Mvc.Testing, coverlet.MTP (test). Tests run on Microsoft.Testing.Platform, because xunit.v3 4 refuses VSTest on the .NET 10 SDK. `dotnet list package --vulnerable` runs in CI.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-003 - version-namespace-routing | ravintio-implement | TDD loop for the versioning set-up, the service registration, and the error bodies |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 01:35 PM UTC
