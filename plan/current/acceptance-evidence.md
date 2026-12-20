# Acceptance evidence (0000040)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No package added. `nuget.config` maps every package to nuget.org |
| Requirement coverage | 9 of 9 criteria map to named tests in `Api.Tests` |
| Lint and typecheck | The build has 0 warnings under `TreatWarningsAsErrors`. `dotnet format --verify-no-changes` exits 0 |
| Tests | Full repo suite at P2 passed after the metrics block refresh. Clean clone of HEAD: ASP.NET Core 166 passed, metrics 59 passed |
| Coverage | 100% of lines and 100% of branches in `Api`, against the 90% gate |
| Supply chain | Both action SHAs match their tags. The vulnerable-package scan reports none. A locked restore passes |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 3. Each has a Rework line in the build log:
- the stale metrics block after the start-up checks moved the wiring lines
- the relative version qualifier that the isolation scan missed
- the namespace check that skipped bare `Api.Versions` and versioned namespaces outside it

## Security

No critical, high, or medium finding. The fresh-context review rated the overall risk low. The agent fixed both low items test-first:
- `Api.Tests/IsolationTests.cs` also matches a bare `VN.` qualifier.
- `Api/AppSetup.cs` checks bare `Api.Versions` and any namespace with a version-like segment.

Accepted items:
- a port with leading zeros, which still falls in range
- Kestrel's own empty 400, which fails closed
- the start-up stack trace on standard error, before the server listens

## Execution

The agent ran the built `Api.dll` on a loopback port. `curl` observed each outcome:
- REQ-002: a foreign host got the JSON 400 with `nosniff`. The three loopback names got 200.
- REQ-004 AC-2: an empty id got 404 on both versions.

Test runs cover the rest:
- REQ-001: `StartupCheckTests` plants a duplicate retirement and a `V01` controller. A live server cannot load planted types, so both are not-verifiable by a live run.
- REQ-003: `IsolationTests` checks the real tree and planted references.
- REQ-004 AC-1: the workflow and `nuget.config` hold the expected values, and `WorkflowTests` passed.

## Search evidence

No program was missing. The agent found `dotnet`, `curl`, and `nc` on `PATH`.

## Docs edit pass

A fresh-context subagent edited 4 changed docs in 2 cycles. It fixed one wrong claim: the host rule, not Kestrel, refuses a foreign `OPTIONS *`. The final `prose-check.mjs` exit code was 0 on the changed docs.

## Deviations

- U1 ran the RED marker after it wrote the code. Its new tests had first failed at compile time.
- `dotnet test --artifacts-path` does not isolate an MTP test project. The units used `UseArtifactsOutput` and `ArtifactsPath` properties instead.
