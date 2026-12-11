# Security Report - 0000028-dotnet-aspnet-security

**Scope:** the change in this run: `Api/AppSetup.cs`, `Api/Program.cs`, `Api/LoopbackUrls.cs`, `Api/SecurityHeaders.cs`, `Api/Users/ErrorBody.cs`, and the workflow. The reviewer ran live probes against the built app on `127.0.0.1:18700`.

## Backlog 0000021 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000005 S-001 open bind address | fixed | The app exits 2 on `--urls`, `ASPNETCORE_URLS`, the port keys, or a Kestrel endpoint beyond loopback |
| 0000005 S-002 no `AllowedHosts` | fixed | A foreign or empty `Host` gets a 400 |
| 0000005 S-003 unbounded echo | fixed | The message quotes at most 64 bytes in whole characters |
| 0000005 S-004 `Server: Kestrel`, no `nosniff` | fixed | Every response carries `nosniff` and no `Server` header, the host filter 400 included |
| 0000005 S-008 floating runner and comment | fixed | `ubuntu-26.04`, the `10.0.4xx` band check, the `v4.4.0` comment, and the `main` guard |
| 0000005 S-009 framework outside the scan | fixed | CI installs the newest patch of the band, which brings the newest servicing runtime, and lists the runtimes |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | A configuration key that a later release adds to bind addresses would pass the check. | `Api/LoopbackUrls.cs` | Low | The check reads each key that .NET 10 reads. Kestrel still logs each address it binds | accepted |
| S-002 | `localhost` passes by name. Kestrel binds what the resolver returns for it. | `Api/LoopbackUrls.cs` | Low | The hosts file belongs to the local machine owner | accepted |
| S-003 | Two CI runs can use different SDK patches in the band. | `.github/workflows/dotnet-aspnet-versions.yml` | Low | The band check keeps the line fixed. The newest patch carries the newest fixes | accepted |
| S-004 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change. The package scan found no vulnerable package.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 a missed configuration source | Mitigated for each key .NET 10 reads. S-001 covers a future key. |
| R-002 the host filter breaks the test server | Mitigated. `localhost` stays allowed, and every API test passed. |
| R-003 the echo cap splits a character | Mitigated. The cap counts whole runes, and a test covers it. |

## Overall risk

Low. The run closes the network exposure, adds a host filter, and adds `nosniff`.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
