# Execution Plan - ASP.NET Core versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Version:** 0.5.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-users-endpoint.md](requirements/req-001-v1-users-endpoint.md) | v1 users endpoint returns `id` and `name` |
| [req-002-v2-users-endpoint.md](requirements/req-002-v2-users-endpoint.md) | v2 users endpoint returns `id`, `givenName`, and `familyName` |
| [req-003-version-namespace-routing.md](requirements/req-003-version-namespace-routing.md) | Version controllers route by namespace convention and share one container-registered service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of the `Api` project | 90% or more | `coverlet.MTP` threshold in the test run |
| NFR-003 | Security | Known vulnerable NuGet packages | 0 | `dotnet list package --vulnerable --include-transitive` in P3 and in CI |

## API Summary

The full contract is in `src/dotnet-aspnet-versions/docs/openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/dotnet-aspnet-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | dotnet-aspnet-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[Versions.V1 UsersController]
    C -->|GET /api/v2| V2[Versions.V2 UsersController]
    A[Asp.Versioning namespace convention] -->|version 1| V1
    A -->|version 2| V2
    K[Built-in container] -->|injects IUserService| V1
    K -->|injects IUserService| V2
    K -->|registers| S[SeedUserService]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `Api.Tests/Api.Tests.csproj` holds every test. No repo test folder runs C# | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/dotnet-aspnet-versions/DotnetAspnetVersions.slnx` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Api.csproj` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Program.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api/AppSetup.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Users/` | new | U1 |
| `src/dotnet-aspnet-versions/Api.Tests/Api.Tests.csproj` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Versions/V1/` | new | U2 |
| `src/dotnet-aspnet-versions/Api/Versions/V2/` | new | U3 |
| `.github/workflows/dotnet-aspnet-versions.yml` | new | U4 |
| `product.yml` | 50a2219 | U1 |
| `docs/component-registry.md` | 50a2219 | U5 |
| `docs/dependency-graph.md` | 50a2219 | U5 |
| `docs/architecture-overview.md` | 50a2219 | U5 |
| `docs/api-index.md` | 50a2219 | U5 |
| `docs/decisions-index.md` | 50a2219 | U5 |

## Concurrency plan

Units: U1 solution, users core, app set-up, and error bodies. U2 V1 folder. U3 V2 folder. U4 CI job. U5 living docs. U6 convention and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `DotnetAspnetVersions.slnx`, `Api/Api.csproj`, `Api/Program.cs`, `Api/AppSetup.cs`, `Api/Users/`, `Api.Tests/Api.Tests.csproj`, `Api.Tests/Users/`, `product.yml` | 1 | Every later unit uses the app set-up and the users core | build:bin-obj |
| U2 | U1 | `Api/Versions/V1/`, `Api.Tests/Versions/V1Tests.cs` | 2 | none | build:bin-obj |
| U3 | U1 | `Api/Versions/V2/`, `Api.Tests/Versions/V2Tests.cs` | 3 | U2 and U3 share the `bin` and `obj` build output | build:bin-obj |
| U4 | U1 | `.github/workflows/dotnet-aspnet-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `Api.Tests/ConventionTests.cs`, `Api.Tests/Fixtures/V3/`, `Api.Tests/System/` | 4 | It needs both versions and shares the build output | build:bin-obj, port:ephemeral |
| U5 | U2, U3 | `src/dotnet-aspnet-versions/README.md`, `src/dotnet-aspnet-versions/docs/`, `src/dotnet-aspnet-versions/component.yml`, `docs/` | 4 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | NuGet stays reachable from the build host and CI | No restore, no tests |

## Open Questions

None.
