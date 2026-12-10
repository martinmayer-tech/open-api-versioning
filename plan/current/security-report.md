# Security Report - dotnet-aspnet-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Wave:** not waved
**Version:** 0.5.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low for the stated local prototype use. Medium for production use.
**Components Reviewed:** dotnet-aspnet-versions.
**Review Scope:** code review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 0, medium 2, low 7, informational 9.

The app serves one read-only `GET` route per version over a hard-coded in-memory seed. It has no database, no file access, no outbound calls and no credentials. ADR-0004 accepts the lack of auth. The pipeline holds only routing and controllers (`Api/AppSetup.cs:16-18`).

The review found no critical or high issue. The two medium findings both concern reach from outside the loopback trust boundary. No code stops a public bind, and no host filter blocks DNS rebinding.

The reviewer ran the app from a scratch copy of `HEAD` with SDK 10.0.115 and runtime 10.0.15. `dotnet run --project Api` was the start command. The reviewer stopped every server afterwards. The reviewer checked every file:line cite below with `grep -n` or `cat -n`.

## Findings

All paths sit under `src/dotnet-aspnet-versions/` unless they start with `.github/`.

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | config | dotnet-aspnet-versions | No `launchSettings.json` and no `appsettings.json` exist. So Kestrel uses its default URL. The startup log showed `Now listening on: http://localhost:5000`. `/proc/net/tcp` showed `0100007F:1388`, which is 127.0.0.1:5000 only. The IPv6 loopback bind failed on the review host. A run with `--urls http://0.0.0.0:5055` listened on every interface with no warning. `ASPNETCORE_URLS` has the same effect. `README.md:5` warns against exposure. `README.md:47` shows the safe form. No code checks the bind address. With no auth (S-007), a public bind exposes every route. | Keep the README warning. Log a warning at start when any server address is not loopback. Do not publish a Docker or deploy recipe until ADR-0004 is superseded. | open |
| S-002 | medium | config | dotnet-aspnet-versions | `AllowedHosts` is unset because no configuration file exists. Host filtering then accepts any `Host` value. A request with `Host: evil.example` returned 200 and the user. An HTTP/1.0 request with no `Host` also returned 200. A web page that a developer opens can use DNS rebinding to reach `localhost:5000` as its own origin. It can then read every response. The data is synthetic, so the impact today is small. A future private route would inherit the gap. | Set `AllowedHosts` to `localhost;127.0.0.1;[::1]` through code or a committed `appsettings.json`. Add a test that expects 400 for a foreign `Host`. | open |
| S-003 | low | injection | dotnet-aspnet-versions | `Api/Users/ErrorBody.cs:10` puts the raw id into the 400 message. `Api/Users/UserResponder.cs:13` returns it through `BadRequestObjectResult`. The app sets no JSON encoder. So the MVC JSON formatter uses `JavaScriptEncoder.UnsafeRelaxedJsonEscaping`. It escapes `"`, `\` and control characters but leaves `<`, `>`, `&` and `'` raw. A request for `/api/v1/users/abc%3Cscript%3E%22%01%0A` returned `"The id \"abc<script>\"\u0001\n\" is not an integer."`. U+2028 came back as ` `. The string cannot leave the JSON value, so JSON injection fails. The type is `application/json; charset=utf-8`, so a browser does not run it. The app does not log the id, so log injection does not apply. Kestrel caps the request line at 8192 bytes by default. An 8000 character id came back in an 8074 byte body. An 8170 character id got 414 with an empty body. An id of 2700 `%01` sequences gave a 16274 byte body, a twofold growth. | Cap the echoed value at 64 characters or drop it from the message. Optionally set `JavaScriptEncoder.Default` on `JsonOptions` in `Api/AppSetup.cs:25` so `<` and `>` become `<` and `>`. | open |
| S-004 | low | config | dotnet-aspnet-versions | Every response carries `Server: Kestrel`. No response carries `X-Content-Type-Options: nosniff`. `Api/AppSetup.cs:16-18` adds no header middleware. Combined with S-003, an old browser could sniff the 400 body as HTML. The header also names the server stack to a scanner. | Set `KestrelServerOptions.AddServerHeader` to false. Add `nosniff` in a small middleware before `MapControllers` at `Api/AppSetup.cs:17`. | open |
| S-005 | low | injection | dotnet-aspnet-versions | The id pattern at `Api/Users/UserId.cs:15` is `^[0-9]{1,9}$`. In .NET, `$` also matches before a final newline. `int.TryParse` at line 12 then accepts the trailing newline as white space. A request for `/api/v1/users/1%0A` returned user 1. `/api/V1/users/0001` also returned user 1. Both are aliases of a valid id. The nine digit cap holds, so the parse cannot overflow. `Api.Tests/Users/UsersCoreTests.cs:35` tests a leading space but no trailing newline. | Use `^[0-9]{1,9}\z`. Parse with `NumberStyles.None` and `CultureInfo.InvariantCulture`. Add `"1\n"` to the rejected test cases. | mitigated: P3 changed the pattern to `\z`, and `UsersCoreTests` rejects `"1\n"`. `0001` stays an alias of id 1 |
| S-006 | low | config | dotnet-aspnet-versions | The app serves plain HTTP only. `Api/AppSetup.cs:16-18` calls neither `UseHttpsRedirection` nor `UseHsts`. No certificate or HTTPS endpoint exists. On loopback this is normal practice. Any shared deployment would send traffic in clear text. | Terminate TLS at a proxy or add an HTTPS endpoint before any shared deployment. Add HSTS for that deployment only. | accepted for local use |
| S-007 | low | auth | dotnet-aspnet-versions | `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` have no auth and no rate limit (`Api/Versions/V1/UsersController.cs:12-13`, `Api/Versions/V2/UsersController.cs:12-13`). Kestrel sets no connection limit by default. Anyone who reaches the port can enumerate ids. ADR-0004 accepts this for local use. The data is two synthetic records (`Api/Users/SeedUserService.cs:8-9`). | Keep the README warning. Add auth, the ASP.NET Core rate limiter and connection limits before any shared deployment. Supersede ADR-0004 then. | accepted |
| S-008 | low | iac | dotnet-aspnet-versions | `.github/workflows/dotnet-aspnet-versions.yml:37` pins `actions/checkout` to `11d5960a...`. `git ls-remote` shows that SHA is `v4.4.0` and also the moving `v4` tag. The comment names the floating major. Line 42 pins `actions/setup-dotnet` to `0f4a354d...`, which matches the `v6.1.0` comment. Line 26 uses `ubuntu-latest`. `global.json:4` sets `rollForward` to `latestFeature`, so CI takes the newest 10.0 SDK at run time. Line 22 sets `cancel-in-progress: true`, so a second push to `main` can cancel the first scan. | Change the checkout comment to `v4.4.0`. Set `cancel-in-progress` to false for push events on `main`. Pin the runner image if reproducibility matters. | open |
| S-009 | low | dependency | dotnet-aspnet-versions | `dotnet list package --vulnerable` scans NuGet packages only. It does not scan the shared `Microsoft.AspNetCore.App` framework, which holds Kestrel. The review host runs runtime 10.0.15. `Api.Tests/Api.Tests.csproj:9` pins `Microsoft.AspNetCore.Mvc.Testing` 10.0.16, so a newer servicing release exists. The review did not check which fixes 10.0.16 holds. Runtime patches depend on the operator. | Run the newest 10.0 servicing runtime on every host. Record the runtime version in the README run section. | open |
| S-010 | informational | injection | dotnet-aspnet-versions | `VersionByNamespaceConvention` (`Api/AppSetup.cs:28`) mounts any controller in an `Api.Versions.VN` namespace. Only the `Api` assembly is an application part (`Api/AppSetup.cs:25`). A new route therefore needs a source change, which equals any code change. `Api.Tests/ConventionTests.cs:64` asserts exactly two versioned actions. So a stray controller fails the build. The V3 fixture lives in the test assembly and loads only in `ConventionTests`. | Keep the action count assertion. Review every new `V*` folder like code. | mitigated |
| S-011 | informational | auth | dotnet-aspnet-versions | The component has no `appsettings.json`, no `launchSettings.json`, no `UserSecretsId` and no `.env`. A grep of `Api/` finds no key, token, password or connection string. `WebApplication.CreateBuilder` (`Api/AppSetup.cs:13`) still reads environment variables and command line values. An operator can change the bind or environment that way. `.gitignore:1-5` lists build and coverage output only. It ignores no secret file such as `appsettings.*.local.json` or `.env`. | Add `.env` and local settings files to `.gitignore` before any feature needs a secret. Keep secrets in user-secrets or the host environment. | mitigated |
| S-012 | informational | data-exposure | dotnet-aspnet-versions | `dotnet run --project Api` logged `Hosting environment: Production`, so the developer exception page stays off. `WebApplication` adds that page only in `Development`. The reviewer confirmed a `Development` start with `ASPNETCORE_ENVIRONMENT`. No route code throws, so no probe reached the page. Unknown routes and versions returned 404 with an empty body. `/api/v1/users/%00`, a `GARBAGE` request line and `Content-Length: abc` each got a Kestrel 400 with an empty body. The app registers no ProblemDetails service. No response held a stack trace, path or version string. | Keep `Production` as the default. Never set `Development` on a shared host. Add `UseExceptionHandler` before any route can throw. | mitigated |
| S-013 | informational | injection | dotnet-aspnet-versions | No request value reaches the file system. `Api/` holds no `wwwroot`, and `Api/AppSetup.cs:16-18` adds no `UseStaticFiles` or file provider middleware. The content root is `Api/`, but no middleware serves it. Kestrel keeps `%2F` encoded in route values. `/api/v1/users/..%2f..%2fApi.csproj` returned the 400 `INVALID_ID` body. | None. | mitigated |
| S-014 | informational | config | dotnet-aspnet-versions | `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS` and `TRACE` on `/api/v1/users/1` each returned 405 with `Allow: GET`. `HEAD` also returned 405, which is a minor HTTP deviation but not a risk. The app adds no CORS middleware. A request with a foreign `Origin` got no `Access-Control-Allow-Origin` header. So the browser same-origin rule applies, apart from S-002. `Accept: application/xml` still returned JSON. | None. | mitigated |
| S-015 | informational | dependency | dotnet-aspnet-versions | `dotnet restore --locked-mode` succeeded. `dotnet list package --vulnerable --include-transitive` reported no vulnerable packages for `Api` and `Api.Tests`. `Asp.Versioning.Mvc` 10.2.1 (`Api/Api.csproj:3`) carries the MIT licence. Its authors are the .NET Foundation and Contributors. Its source is `github.com/dotnet/aspnet-api-versioning`. Its major version tracks .NET 10. `Api/packages.lock.json:5-26` pins three `Asp.Versioning` packages with content hashes. No `nuget.config` exists, so nuget.org is the only source. | Keep the CI scan. Record the scan date. | mitigated |
| S-016 | informational | iac | dotnet-aspnet-versions | The workflow sets `permissions: contents: read` (`.github/workflows/dotnet-aspnet-versions.yml:17-18`). It uses `pull_request` (line 4), not `pull_request_target`, and holds no secrets. It sets `persist-credentials: false` (line 39) and a 15 minute timeout (line 27). It uses no cache. Line 47 restores in locked mode. Lines 60-67 fail the job when the scan output names a vulnerable package. That check matches an English phrase, so a wording change would let it pass. | Parse `dotnet list package --vulnerable --format json` instead of the text output. | mitigated |
| S-017 | informational | data-exposure | dotnet-aspnet-versions | The test lock pulls `Microsoft.Testing.Extensions.Telemetry` 2.5.3 and `Microsoft.ApplicationInsights` 2.23.0 (`Api.Tests/packages.lock.json:61-65`, `:360-368`). Test runs can send usage telemetry to Microsoft. CI opts out at `.github/workflows/dotnet-aspnet-versions.yml:29-31`. `README.md:42` tells developers how to opt out. The `Api` assembly does not ship these packages. | Keep the opt-out in CI and the README. | accepted |
| S-018 | informational | config | dotnet-aspnet-versions | The version reader accepts `v1.0`, `v01` and `V1` as version 1 (ADR-0012, risk R-001). `/api/v1.0/users/1` returned the v1 shape. `/api/vabc`, `/api/v0`, `/api/v1.5` and an 11 digit version all returned 404. `/api/v1/users/1?api-version=2` returned the v1 shape, so a query value cannot override the path. | None. | mitigated |

## Dependency Audit

`dotnet list package --vulnerable --include-transitive` ran in the scratch copy after `dotnet restore --locked-mode`. It found no vulnerable package. The scan does not cover the shared framework (S-009).

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| Asp.Versioning.Mvc | 10.2.1 | none | low | accept-risk |
| Asp.Versioning.Http | 10.2.1 | none | low | accept-risk |
| Asp.Versioning.Abstractions | 10.2.1 | none | low | accept-risk |
| Microsoft.AspNetCore.App (shared runtime) | 10.0.15 on the review host | not scanned | low | upgrade to the newest 10.0 servicing release |
| Microsoft.AspNetCore.Mvc.Testing (test only) | 10.0.16 | none | low | accept-risk. Not shipped |
| xunit.v3 (test only) | 4.0.4 | none | low | accept-risk. Not shipped |
| coverlet.MTP (test only) | 10.1.1 | none | low | accept-risk. Not shipped |
| Microsoft.ApplicationInsights (test only, transitive) | 2.23.0 | none | low | accept-risk. Telemetry opt-out set |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Public exposure of a dev server | Operator passes `--urls http://0.0.0.0:...` or sets `ASPNETCORE_URLS` | dotnet-aspnet-versions | low | high | Loopback default, README warning | No code check (S-001) |
| Cross-origin read of local API | DNS rebinding from a web page to `localhost:5000` | dotnet-aspnet-versions | low | low | Synthetic data, no CORS headers | No host filter (S-002) |
| Injection through the id | Crafted path value in `INVALID_ID` | dotnet-aspnet-versions | low | low | JSON string escaping, JSON content type, 8 KB request line cap | Raw `<` and `>`, no length cap, no `nosniff` (S-003, S-004) |
| Id alias bypass | `1%0A` or `0001` passes the id check | dotnet-aspnet-versions | medium | low | Nine digit cap, read-only data, `\z` anchor | Leading zeros only (S-005) |
| Id enumeration or request flood | Scripted `GET` calls to `/api/vN/users/{id}` | dotnet-aspnet-versions | medium | low | Two synthetic records, loopback bind | No auth or rate limit (S-007) |
| Stack trace leak | Unhandled exception in `Development` | dotnet-aspnet-versions | low | low | `Production` default, no throwing code | None today (S-012) |
| Stray controller adds a route | Write access adds `Api/Versions/V9/` | dotnet-aspnet-versions | low | medium | Action count test, code review | Branch protection only (S-010) |
| Unpatched Kestrel | Known runtime flaw on an old servicing release | dotnet-aspnet-versions | low | medium | CI installs the newest SDK | Scan skips the runtime (S-009) |
| CI supply chain | Moved `v4` tag or new runner image | CI workflow | low | medium | SHA pins, read-only token, no persisted credentials | Floating comment and runner (S-008) |

## Risk Register Cross-Reference

| Row | Verdict | Evidence |
|-----|---------|----------|
| R-001 version aliases | mitigated | `/api/v1.0/users/1` returned the v1 shape. A query `api-version` cannot override the path (S-018). |
| R-002 unversioned controller | mitigated | `Api.Tests/ConventionTests.cs:57-73` checks one version per controller. The register still says open, so its status is stale. |
| R-003 dependency advisory | mitigated | The scan is clean and CI runs it at workflow lines 60-67. It guards only NuGet packages, not the runtime (S-009). |
| R-004 .NET 11 test package | mitigated | `Directory.Build.props:3` targets `net10.0` and `Api.Tests/Api.Tests.csproj:9` pins 10.0.16. Not a security risk. |
| A-001 NuGet reachable | open | Restore and scan both need nuget.org (workflow lines 47 and 62). |

The register has no row for S-001, S-002 or S-009. `docs/risk.md:13` covers public exposure but rates the impact medium. This review rates the impact high because S-007 leaves every route open.

## Recommendations

Ordered by priority (critical first):

1. Set `AllowedHosts` to the loopback names and add a test that expects 400 for a foreign `Host` (S-002).
2. Warn at start on a non-loopback bind and keep the README warning (S-001).
3. Harden the id handling. Cap the echoed value, and add `nosniff` (S-003, S-004, S-005).
4. Run the newest 10.0 servicing runtime and add rows for S-001, S-002 and S-009 to the risk register.
5. Fix the checkout pin comment, set `cancel-in-progress` to false on `main`, and parse the scan as JSON (S-008, S-016).
6. Before any shared deployment, add auth, rate limits, TLS and an exception handler, then supersede ADR-0004 (S-006, S-007, S-012).
