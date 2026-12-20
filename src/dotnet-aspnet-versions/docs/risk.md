# Risk - dotnet-aspnet-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| The version parser reads `v1.0`, `v01`, and `V1` as version 1, so a client sees more URLs than the contract lists | high | low | ADR-0012 records the aliases. A test pins `v1.0` to the v1 shape |
| A controller in a namespace with no `VN` segment gets no version and no route | low | low | `ConventionTests` checks that every controller under `Api.Versions` carries one version. Start-up stops on a namespace such as `V01` (ADR-0043) |
| A bad retirement declaration breaks the app | low | medium | Start-up resolves each retirement and stops on a duplicate or broken one (ADR-0043) |
| One version namespace uses another | low | medium | `IsolationTests` checks signatures and source files (ADR-0043) |
| A NuGet source from the machine configuration serves a package | low | medium | The component `nuget.config` clears machine sources and maps every package to nuget.org (ADR-0043) |
| An unknown version returns 404 with an empty body, not the shared error body | high | low | ADR-0012 records the gap. The contract documents it |
| .NET 11 has shipped, and `Microsoft.AspNetCore.Mvc.Testing` 11 needs `net11.0` | high | low | Every Microsoft package stays on the 10.0 line (ADR-0014) |
| A NuGet package gains a known vulnerability | low | medium | `dotnet list package --vulnerable --include-transitive` runs in P3 and in CI. CI never cancels a run on `main` |
| The installed shared framework lacks a servicing fix for a vulnerability | low | medium | CI pins the SDK band, so each run installs the newest servicing runtime. The scan can't see the framework (ADR-0034) |
| NuGet becomes unreachable from the build host or CI | low | high | None. A restore and the tests need NuGet |
| Someone exposes the app to a public network | low | medium | The app exits with status 2 on a server address that is not loopback. The host filter refuses a foreign `Host` (ADR-0034) |
