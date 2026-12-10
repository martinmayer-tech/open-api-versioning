# Acceptance Evidence - 0000005-dotnet-aspnet-versions

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The C# prefer and avoid list holds no entries yet |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests tagged `Covers REQ-nnn AC-n` |
| Lint (`dotnet format --verify-no-changes`) | Pass |
| Typecheck | Pass. The build treats warnings as errors with nullable checks on |
| Test, clean clone at `74ffb02` | 140 passed, 0 failed across five components. ASP.NET Core line coverage of `Api` 100% |
| Baseline | No baseline failures. No new failing suite |
| Dependency audit (`dotnet list package --vulnerable --include-transitive`) | No vulnerable package in `Api` or `Api.Tests` |
| Build | `dotnet build` and a Kestrel start pass |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1 (security S-005, the trailing newline in the id pattern).

## Security

- Critical 0, high 0, medium 2, low 7, informational 9. See `plan/current/security-report.md`.
- S-001 (medium, open): a non-loopback `--urls` value exposes the API with no warning. The default bind is `localhost:5000`.
- S-002 (medium, open): `AllowedHosts` is unset, so a DNS rebinding page could read the local API. The data is synthetic and read-only.
- S-005 (low, mitigated): `src/dotnet-aspnet-versions/Api/Users/UserId.cs:15` now ends the pattern with `\z`. `UsersCoreTests` rejects `"1\n"`.
- S-003 (low, open): the 400 message echoes the raw id, and Kestrel's request line limit caps it.

## Execution

- 8 of 9 criteria read `verified` against a live Kestrel server. See `plan/current/verification-report.md`.
- REQ-003 AC-1 ran with a temporary `Api/Versions/V3` controller in a scratch copy. No other file changed.
- REQ-003 AC-3 is `not-verifiable` by a live run. The app always registers `SeedUserService`, so `ConventionTests` holds the only observation.
- NFR-001: p95 1.28 ms over 100 sequential requests. The target is under 50 ms.
- No check reported a missing program. P0 installed `dotnet-sdk-10.0` from the package mirror.

## Docs edit pass

- Scope: 18 changed docs under `docs/`, `ravintio-overrides/`, and `src/dotnet-aspnet-versions/`.
- 2 cycles and 7 fixes. The agent reverted 1 fix that contradicted the live output.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
