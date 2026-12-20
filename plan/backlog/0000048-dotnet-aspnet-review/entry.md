---
title: "Backlog Entry: 0000048 - ASP.NET Core review findings"
summary: "Verified engineering, coverage, and security findings for ASP.NET Core, for pickup by roadmap row 28."
status: "open"
priority: "low"
theme: "code-improvement"
---
# Backlog Entry: 0000048 - ASP.NET Core review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/dotnet-aspnet-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 100% (155/155 lines), branch 94.6% (53/56), `Api` assembly, via `dotnet test --no-build --results-directory /tmp/claude-0/s/572534827729/scratchpad/net-cov` (coverlet.MTP args from Api.Tests.csproj, cobertura output). `dotnet test --collect:"XPlat Code Coverage"` does not run: the project uses Microsoft.Testing.Platform, which rejects it (`Option '--collect' uses VSTest syntax, which is not supported by Microsoft.Testing.Platform`, exit 5).
- Tests: 86 passed / 0 failed (39 test methods), `dotnet test --no-build`. Restore `--locked-mode`, build (0 warnings, TreatWarningsAsErrors), and `dotnet format --verify-no-changes` all clean on local SDK 10.0.115 / runtime 10.0.15.
- Vulnerability scan: `dotnet list package --vulnerable --include-transitive` -> "has no vulnerable packages" for Api and Api.Tests. `--outdated`: only Microsoft.AspNetCore.Mvc.Testing 10.0.16 -> 11.0.1 (major, net11, not applicable).
- Findings: high 0, medium 0, low 7, info 2.

### Findings
| ID | Severity | Category | Location | Finding | Evidence | Suggested fix |
|----|----------|----------|----------|---------|----------|---------------|
| NET-01 | low | engineering | src/dotnet-aspnet-versions/Api/Versions/RetiringVersions.cs:11, :28 | Retirement discovery runs lazily on the first request, and a bad declaration (two `IVersionRetirement` classes in one `VN` namespace, a class with no parameterless ctor, or a `Retirement` with sunset <= deprecation) throws inside `Lazy<T>`. `Lazy` in its default ExecutionAndPublication mode caches the exception, so the app starts fine and then answers 500 to every request through `RetirementHeaders`, not only `/api/` ones. | `private readonly Lazy<...> _all = new(() => Find(parts));` and `found.Add(version, ((IVersionRetirement)Activator.CreateInstance(type)!).Retirement);` (`Dictionary.Add` throws on a duplicate key). No test covers a duplicate or invalid declaration. | Resolve `RetiringVersions.All` once at startup (e.g. in `AppSetup.Build` after `builder.Build()`), so a bad declaration fails the start. Throw a message that names both types on a duplicate. Add a test. |
| NET-02 | low | engineering | src/dotnet-aspnet-versions/Api/LoopbackUrls.cs:9; Api/AppSetup.cs:22 | The allowlist is a public mutable static array, and the same instance goes into `HostFilteringOptions.AllowedHosts` (an `IList<string>`). Any code that writes to either one changes the security allowlist for the process. | `public static readonly string[] AllowedHosts = ["localhost", "127.0.0.1", "[::1]"];` and `options.AllowedHosts = LoopbackUrls.AllowedHosts;` | Expose `IReadOnlyList<string>` (or `ImmutableArray<string>`) and pass a copy: `options.AllowedHosts = [.. LoopbackUrls.AllowedHosts];`. |
| NET-03 | low | engineering | src/dotnet-aspnet-versions/Api/AppSetup.cs:20-24 | A foreign Host gets the framework's HTML 400 page with `Content-Type: text/html`, unlike every other error from the app (JSON body or empty body). The contract (docs/interface-contract.md:48) only sets the 400 status, so this is a consistency issue, not a contract break. `nosniff` is present. | Live probe `curl -H 'Host: evil.example' http://127.0.0.1:5987/api/v1/users/1` -> `HTTP/1.1 400`, `Content-Type: text/html`, `<h2>Bad Request - Invalid Hostname</h2>` | Set `options.IncludeFailureMessage = false;` in the same `PostConfigure`, which gives an empty 400 like the unknown-version 404. Extend `HostFilterAllowsLocalNamesOnly` to assert the body. |
| NET-04 | low | engineering | src/dotnet-aspnet-versions/Api/Versions/V1/UsersController.cs:12; V2/UsersController.cs:12 | An empty id (`/api/v1/users/`) gets a 404 with an empty body, because the `{id}` route does not match. docs/interface-contract.md:24 says "Any other value returns 400 with the error body below". This case is not listed among the quirks in component.yml, and no test pins it. | Live probe `GET /api/v1/users/` -> `HTTP/1.1 404 Not Found`, `Content-Length: 0` (Deprecation and Sunset headers present). | Do not change the contract. Either add the case to component.yml `quality.quirks` and docs, next to the unknown-version 404, or match it with an optional `{id?}` route that returns the INVALID_ID body. Add a test that pins the chosen behaviour. |
| NET-05 | low | engineering | src/dotnet-aspnet-versions/README.md:9-32 | The README layout block is out of date. It omits `Api/LoopbackUrls.cs`, `Api/SecurityHeaders.cs`, and the tests `HardeningTests.cs`, `LoopbackUrlsTests.cs`, `WorkflowTests.cs`, `Fixtures/V3/`, and `System/StartCheckTests.cs`. | The layout lists only `AppSetup.cs`, `Program.cs`, `Users/`, and `Versions/` under `Api/`, and only `Users/`, `Versions/`, `System/`, `ConventionTests.cs` under `Api.Tests/`. `ls Api` shows `LoopbackUrls.cs SecurityHeaders.cs`. | Add the missing files with one-line roles. |
| NET-06 | low | engineering | src/dotnet-aspnet-versions/docs/test-coverage.md:5 | The recorded test count does not match the suite. | Doc: `**Test count:** 59`. Measured: `total: 86` (39 `[Fact]`/`[Theory]` methods, 58 `InlineData` rows). | Update the count, and say whether it counts methods or cases. |
| NET-07 | low | coverage | src/dotnet-aspnet-versions/Api/LoopbackUrls.cs:33; Api/Versions/RetirementHeaders.cs:27; Api/Versions/RetiringVersions.cs:24 | Three branches are only half covered, and some security-relevant inputs to the bind check have no test. | Cobertura: LoopbackUrls.cs:33 `50% (1/2)` (a URL with no `://` is never tested), RetirementHeaders.cs:27 `50% (1/2)` (null `path.Value`), RetiringVersions.cs:24 `50% (1/2)` (null namespace). `LoopbackUrlsTests` has no case for a scheme-less address (`0.0.0.0:5000`), a malformed `http://[::1:5000` (no `]`), `http://unix:/tmp/s`, a Kestrel `Https` endpoint, or upper-case `LOCALHOST`. | Add `InlineData` rows to `LoopbackUrlsPass` / `OtherAddressesFail` for these, plus the NET-01 duplicate test. |
| NET-08 | info | security | .github/workflows/dotnet-aspnet-versions.yml:5, :11, :23 | The workflow triggers on `master` as well as `main`, but only `refs/heads/main` is spared from cancellation. The remote has no `master` branch (`git branch -a`: origin/main only), so the trigger is dead config today. If `master` were ever used, runs on it could be cancelled, which goes against ADR-0029 ("A run on main is never cancelled"). | `branches: [ main, master ]` and `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from both triggers. |
| NET-09 | info | security | src/dotnet-aspnet-versions/ (no nuget.config) | Restore uses whatever package sources the machine-level NuGet config has. There is no `<clear/>` and no `packageSourceMapping`. Lock files with `contentHash` and `--locked-mode` in CI reduce the risk a lot, so this is defence in depth only. | `find . -iname nuget.config` -> none; dotnet output: "The following sources were used: https://api.nuget.org/v3/index.json". | Add a component `nuget.config` with `<clear/>`, nuget.org, and a `packageSourceMapping` of `*` to nuget.org. |

### Not findings
- ADR-0034 S-001 to S-009 still hold. `LoopbackUrls.Refused` covers `urls`, `http_ports`, `https_ports`, and `Kestrel:Endpoints:*:Url`, and `Program` exits 2 before `RunAsync` (StartCheckTests passes). A wildcard, a non-IP host, `[::]`, a LAN IP, and a malformed `[` all fail closed. The extra-config-key bypass is an accepted risk in ADR-0034.
- Host filter: localhost, 127.0.0.1, and [::1] with any port pass. A foreign or empty Host gets 400, and the 400 carries `nosniff` because the startup filter sits at index 0.
- `nosniff` is on every response, including 404/405/400 and host-filter rejections. There is no `Server` header (`AddServerHeader = false`).
- Echo cap: 64 UTF-8 bytes, cut on rune boundaries. `GetByteCount` and `EnumerateRunes` count a lone surrogate the same way. JSON serialization escapes quotes and control characters. ADR-0029 accepts keeping the id in the message.
- `UserId` regex `^[0-9]{1,9}\z` has anchors and runs in linear time (no ReDoS), and it rejects non-ASCII digits and a trailing newline. A leading zero (`007`) resolves to 7, which matches the contract ("one to nine ASCII digits").
- Retirement headers: the values match the contract (`@1796083200`, `Wed, 30 Jun 2027 23:59:59 GMT`), the code sets the headers before the endpoint runs, and the aliases v1.0/V1 work.
- CI: `permissions: contents: read`, `persist-credentials: false`, no `${{ }}` untrusted input in run steps, and timeout 15m. The agent checked both action SHAs with `git ls-remote`: checkout `11d5960a...` = refs/tags/v4.4.0 and setup-dotnet `0f4a354d...` = refs/tags/v6.1.0. The workflow pins the runner to ubuntu-26.04 and pins and checks the SDK band 10.0.4xx. It uses `restore --locked-mode`, and the vulnerable-scan grep fails the job.
- Build quality: TreatWarningsAsErrors, latest-recommended analyzers, EnforceCodeStyleInBuild, nullable enabled. Format is clean. The review found no dead code.
- The review found no credentials in the component or its workflow.

## Suggested Action

Roadmap row 28 (`0000040-dotnet-aspnet-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
