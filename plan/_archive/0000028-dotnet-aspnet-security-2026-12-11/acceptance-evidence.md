# Acceptance Evidence - 0000028-dotnet-aspnet-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new package. `dotnet list package --vulnerable --include-transitive` finds no vulnerable package |
| Semantic correctness | Pass. 8 of 8 acceptance criteria map to tests in `Api.Tests/HardeningTests.cs`, `Api.Tests/LoopbackUrlsTests.cs`, `Api.Tests/System/StartCheckTests.cs`, and `Api.Tests/WorkflowTests.cs` |
| Lint and typecheck | `dotnet format --verify-no-changes` and `dotnet build` pass |
| Test, clean clone at `dfd69a6` | 439 passed, 0 failed across seven components. The coverage gate in `Api.Tests.csproj` passes |
| Baseline | No baseline failures. No new failing suite |
| Build | `dotnet build` builds `Api.dll`, and it serves both versions on loopback |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 2. The host filter 400 needed `nosniff`, and a user story broke the sentence limit.

## Security

- Critical 0, high 0, medium 0, low 4. See `plan/current/security-report.md`.
- 6 findings of backlog 0000021 end fixed.

## Execution

- 8 of 8 criteria read `verified` against the built app. See `plan/current/verification-report.md`.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/`, `src/dotnet-aspnet-versions/`, and the changelog.
- 1 cycle and 3 fixes. The main fix made the ADR's S-008 row name CI as the actor.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
