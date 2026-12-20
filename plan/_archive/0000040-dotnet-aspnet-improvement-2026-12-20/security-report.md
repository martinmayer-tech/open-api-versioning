# Security report (0000040-dotnet-aspnet-improvement)

A read-only subagent reviewed `src/dotnet-aspnet-versions` in a scratch copy. It sent raw TCP probes to the built app on a loopback port and stopped each process by its PID.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The isolation scan missed a relative qualifier such as `V1.UserV1` inside a method body | `Api.Tests/IsolationTests.cs` | Low | Fixed in P3: the scan also matches a bare `VN.` qualifier. `PlantedSourceReferenceIsReported` covers it |
| The namespace check skipped a controller in bare `Api.Versions` and a versioned namespace outside it, such as `Api.Other.V3` | `Api/AppSetup.cs` | Low | Fixed in P3: start-up checks both. `BadControllerNamespaceFailsWithItsName` covers them |
| The host rule accepts a port with leading zeros, such as `localhost:00080` | `Api/LoopbackHostRule.cs` | Info | Accepted. The port still falls in 1 to 65535, and the framework filter agrees |
| Kestrel accepts an `https://localhost` absolute-form target on a cleartext connection | Kestrel | Info | Accepted. The scheme stays `http` |
| Kestrel sends its own empty 400 without `nosniff` before any middleware runs | Kestrel | Info | Accepted. It fails closed with no body |
| A failed start-up check prints a stack trace to standard error | `Api/AppSetup.cs` | Info | Accepted. It runs before the server listens, so no client sees it |
| The log records the `Host` of a refused request | framework logging | Info | Accepted. Kestrel limits the characters a `Host` can hold |
| CI resolves the SDK band `10.0.4xx` and pins an older checkout major | `.github/workflows/dotnet-aspnet-versions.yml` | Info | Accepted under ADR-0034 |
| The vulnerable-package step greps the output text | `.github/workflows/dotnet-aspnet-versions.yml` | Info | Partly mitigated. The step fails on a non-zero exit |

## Probes

- Host: the rule refused about 30 forms, including bad ports, a trailing dot, `127.1`, IPv4-mapped IPv6, and an empty host. Kestrel refused zones, percent-encoding, userinfo, IDN names, NUL bytes, and two `Host` headers.
- The refusal body is static, 89 bytes, and echoes nothing. A request after a refusal on one keep-alive connection got 200.
- Absolute-form targets with a foreign authority or a foreign `Host` got 400. `OPTIONS *` and `CONNECT` with a foreign host got the JSON 400.
- Paths: `/api/v10/` and encoded slashes carried no v1 header. Dot segments resolve before routing.
- The start-up checks stopped `Api.Versions.V2.Admin` before the server listened.

## Supply chain

- `actions/checkout` tag `v4.4.0` resolves to `11d5960a326750d5838078e36cf38b85af677262`, which matches the workflow pin.
- `actions/setup-dotnet` tag `v6.1.0` resolves to `0f4a354dd5547a28c70b7853dbd95d5b67886e73`, which matches the workflow pin.
- `dotnet list package --vulnerable --include-transitive` reports no vulnerable package in either project.
- `nuget.config` clears machine sources and maps every package to nuget.org. A locked restore passes.

## Risk register

- The start-up checks mitigate the fixture risk. The `Fixtures/V3` tests pass.
- The locked restore and the clean clone mitigate the `nuget.config` risk.
- Kestrel and the host rule mitigate the absolute-form and duplicate `Host` risk, and raw-socket tests pin both.

## Overall rating

Low. No critical, high, or medium finding remains open.
