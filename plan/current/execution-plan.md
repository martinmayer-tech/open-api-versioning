# Execution Plan - ASP.NET security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Version:** 0.19.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff`, no `Server` header, and a 64-byte echo cap |
| [req-002-local-only.md](requirements/req-002-local-only.md) | A host filter and an address check at start |
| [req-003-pinned-ci.md](requirements/req-003-pinned-ci.md) | A pinned runner and SDK band |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing system test |
| NFR-002 | Quality | Test coverage | 90% of lines | The coverage gate in `Api.Tests.csproj` |

## API Summary

The full contract is in `src/dotnet-aspnet-versions/docs/openapi-spec.yaml`. The users routes keep their shape. A long bad id gets a capped echo, and a foreign `Host` gets a 400.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/dotnet-aspnet-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | dotnet-aspnet-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    D[Developer] -->|--urls| P[Program]
    P -->|LoopbackUrls| A[AppSetup]
    C[Client] --> N[nosniff middleware]
    N --> H[Host filter]
    H --> R[Versioned controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Echo cap | `Api.Tests/Users/UsersCoreTests.cs`, `Api.Tests/Versions/V1Tests.cs`, `V2Tests.cs`, and `LiveServerTests.cs` assert the short `abc` message, still valid | U1 |
| `nosniff` and `Server` | none found | U1 |
| Host filter | The test server sends `Host: localhost`, still allowed. `LiveServerTests.cs` sends `127.0.0.1`, still allowed | U2 |
| Address check | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/dotnet-aspnet-versions/Api/AppSetup.cs` | a514776 | U1 |
| `src/dotnet-aspnet-versions/Api/SecurityHeaders.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api/Users/ErrorBody.cs` | 0700b5c | U1 |
| `src/dotnet-aspnet-versions/Api.Tests/HardeningTests.cs` | new | U1 |
| `src/dotnet-aspnet-versions/Api/LoopbackUrls.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api/Program.cs` | 0700b5c | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/LoopbackUrlsTests.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/System/StartCheckTests.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/WorkflowTests.cs` | new | U3 |
| `.github/workflows/dotnet-aspnet-versions.yml` | 0700b5c | U3 |
| `src/dotnet-aspnet-versions/README.md` | a514776 | U4 |
| `src/dotnet-aspnet-versions/component.yml` | 4a2609f | U4 |
| `src/dotnet-aspnet-versions/docs/interface-contract.md` | a514776 | U4 |
| `src/dotnet-aspnet-versions/docs/openapi-spec.yaml` | a514776 | U4 |
| `src/dotnet-aspnet-versions/docs/dependencies.md` | 0700b5c | U4 |
| `src/dotnet-aspnet-versions/docs/risk.md` | 0700b5c | U4 |
| `src/dotnet-aspnet-versions/docs/scope.md` | 4a2609f | U4 |
| `src/dotnet-aspnet-versions/docs/test-coverage.md` | a514776 | U4 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 local only), U3 (REQ-003 pinned CI), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `AppSetup.cs`, the middleware, `ErrorBody.cs`, their tests | 1 | One `dotnet` build output per batch | `bin/` and `obj/` |
| U2 | U1 | `LoopbackUrls.cs`, `Program.cs`, `AppSetup.cs`, their tests | 2 | Edits `AppSetup.cs`, which U1 changes | `bin/` and `obj/` |
| U3 | U2 | The workflow, its test | 3 | Builds the test project that U2 extends | `bin/` and `obj/` |
| U4 | U3 | `docs/`, component docs, README, `component.yml` | 4 | Documents the final state of U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | NuGet stays reachable from CI | No restore and no scan |

## Open Questions

None.
