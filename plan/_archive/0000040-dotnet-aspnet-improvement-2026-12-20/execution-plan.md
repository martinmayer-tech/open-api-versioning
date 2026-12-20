# Execution Plan - ASP.NET Core code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Version:** 0.28.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-checked-start-up.md](requirements/req-001-checked-start-up.md) | Start-up resolves the retirements and checks each version namespace, so a bad declaration stops the start. |
| [req-002-host-rule.md](requirements/req-002-host-rule.md) | A foreign host gets a JSON 400 from a read-only allowlist, and the framework filter stays behind it. |
| [req-003-isolation-and-tests.md](requirements/req-003-isolation-and-tests.md) | A test proves each version namespace uses no other, and tests cover each bind-check input and branch. |
| [req-004-hygiene.md](requirements/req-004-hygiene.md) | CI runs on main only, restore uses one pinned source, and the docs match the code. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | Line and branch coverage of `Api` | 100% lines, 100% branches | coverlet cobertura output from `dotnet test` |
| NFR-002 | Quality | Static checks | 0 build warnings, `dotnet format --verify-no-changes` clean | CI steps |
| NFR-003 | Security | Vulnerable packages | none | `dotnet list package --vulnerable --include-transitive` |

## API Summary

No endpoint changes. A foreign host gets a JSON 400 on every path.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | JSON 400 for a foreign host | REQ-002 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | dotnet-aspnet-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> S[Security headers]
    S --> H[Host check]
    H --> F[Framework host filter]
    F --> R[Retirement headers]
    R --> V[Versioned controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Start-up and host middleware | `Api.Tests/HardeningTests.cs`, `Api.Tests/Versions/RetirementHeaderTests.cs`, `Api.Tests/System/LiveServerTests.cs` | U1 |
| Convention, bind check, workflow | `Api.Tests/ConventionTests.cs`, `Api.Tests/LoopbackUrlsTests.cs`, `Api.Tests/WorkflowTests.cs` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/dotnet-aspnet-versions/Api/AppSetup.cs` | d1b7364 | U1 |
| `src/dotnet-aspnet-versions/Api/LoopbackUrls.cs` | d1b7364 | U1 |
| `src/dotnet-aspnet-versions/Api/SecurityHeaders.cs` | d1b7364 | U1 |
| `src/dotnet-aspnet-versions/Api/Versions/RetiringVersions.cs` | a514776 | U1 |
| `src/dotnet-aspnet-versions/Api.Tests/HardeningTests.cs` | d1b7364 | U1 |
| `src/dotnet-aspnet-versions/Api.Tests/LoopbackUrlsTests.cs` | d1b7364 | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/ConventionTests.cs` | 0700b5c | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/IsolationTests.cs` | new | U2 |
| `src/dotnet-aspnet-versions/Api.Tests/WorkflowTests.cs` | d1b7364 | U2 |
| `.github/workflows/dotnet-aspnet-versions.yml` | d1b7364 | U2 |
| `src/dotnet-aspnet-versions/nuget.config` | new | U2 |
| `src/dotnet-aspnet-versions/README.md` | d1b7364 | U3 |
| `src/dotnet-aspnet-versions/docs/test-coverage.md` | d1b7364 | U3 |
| `src/dotnet-aspnet-versions/docs/interface-contract.md` | d1b7364 | U3 |
| `src/dotnet-aspnet-versions/component.yml` | d1b7364 | U3 |

## Concurrency plan

Units: U1 (REQ-001, REQ-002), U2 (REQ-003, REQ-004 code and config), U3 (component and living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `Api/AppSetup.cs`, `Api/LoopbackUrls.cs`, `Api/SecurityHeaders.cs`, `Api/Versions/RetiringVersions.cs`, start-up and hardening tests | 1 | - | `artifacts-u1/` build output |
| U2 | none | `ConventionTests.cs`, `LoopbackUrlsTests.cs`, `IsolationTests.cs`, `WorkflowTests.cs`, workflow, `nuget.config` | 1 | - | `artifacts-u2/` build output |
| U3 | U1, U2 | README, component docs, `component.yml`, `docs/` indexes | 2 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A component `nuget.config` with `<clear/>` restores the same lock files. | CI restore fails until the config names the source key. |

## Open Questions

None.
