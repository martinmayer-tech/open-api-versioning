# Execution Plan - ASP.NET Core sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-dotnet-aspnet-sunset
**Version:** 0.12.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version declares an `IVersionRetirement` class, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage or more for the `Api` assembly | `dotnet test` with `coverlet.MTP` |

## API Summary

The full contract is in `src/dotnet-aspnet-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/dotnet-aspnet-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | dotnet-aspnet-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|finds IVersionRetirement| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `AppSetup` registers a middleware and a singleton | `Api.Tests/Users/ContainerTests.cs` resolves `IUserService` only and keeps working | U2 |
| A new `V3` fixture class in `Api.Versions.V3` | `Api.Tests/ConventionTests.cs` counts controller actions only, so a plain class does not change the count | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/dotnet-aspnet-versions/Api/Versions/Retirement.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api.Tests/Versions/RetirementTests.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Versions/IVersionRetirement.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api/Versions/RetiringVersions.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api/Versions/RetirementHeaders.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api/Versions/V1/VersionRetirement.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api/AppSetup.cs` | 0700b5c | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/Fixtures/V3/VersionRetirement.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/Versions/RetirementHeaderTests.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/System/LiveServerTests.cs` | 0700b5c | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `Api/Versions/Retirement.cs`, `Api.Tests/Versions/RetirementTests.cs` | 1 | U2 needs the record | none |
| U2 | U1 | `Api/Versions/IVersionRetirement.cs`, `Api/Versions/RetiringVersions.cs`, `Api/Versions/RetirementHeaders.cs`, `Api/Versions/V1/VersionRetirement.cs`, `Api/AppSetup.cs`, `Api.Tests/Fixtures/V3/VersionRetirement.cs`, `Api.Tests/Versions/RetirementHeaderTests.cs`, `Api.Tests/System/LiveServerTests.cs` | 2 | It needs U1 | none |
| U3 | U2 | `src/dotnet-aspnet-versions/docs/`, `README.md`, `component.yml`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md` | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | NuGet stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
