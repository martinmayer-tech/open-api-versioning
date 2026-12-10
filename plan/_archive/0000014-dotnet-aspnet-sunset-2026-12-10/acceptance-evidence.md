# Acceptance Evidence - 0000014-dotnet-aspnet-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `Api.Tests/Versions/RetirementTests.cs` and `Api.Tests/Versions/RetirementHeaderTests.cs` |
| Lint and typecheck | `dotnet build` with warnings as errors and `dotnet format --verify-no-changes` pass |
| Test, clean clone at `367dc0c` | 285 passed, 0 failed across seven components. ASP.NET line coverage 100% (91 of 91 lines) |
| Baseline | No baseline failures. No new failing suite |
| Build | `dotnet run` starts the app and serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1. `AppSetup` adds the Api assembly as an application part twice. The first scan found each retirement class twice and the app returned 500. The scan now drops duplicate types.

## Security

- Critical 0, high 0, medium 0, low 8. See `plan/current/security-report.md`.
- The header values come from a compiled class, so no request data reaches a header.
- Every path that reaches v1, aliases such as `v1.0` and `/API/V1` included, carries both headers.

## Execution

- 6 of 6 criteria read `verified` against a live Kestrel server. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `V3` namespace in a scratch copy. No other file changed.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: 11 changed docs under `docs/` and `src/dotnet-aspnet-versions/`.
- 2 cycles and 7 fixes. The main fix: ADR-0026 now says the middleware runs before the endpoint, not before routing.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
