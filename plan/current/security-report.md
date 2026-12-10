# Security Report - 0000014-dotnet-aspnet-sunset

**Scope:** the change in this run: `Api/Versions/Retirement.cs`, `IVersionRetirement.cs`, `RetiringVersions.cs`, `RetirementHeaders.cs`, `Api/Versions/V1/VersionRetirement.cs`, and `Api/AppSetup.cs`. The reviewer ran live probes against the built app on `127.0.0.1:18190` and `18191`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the version namespace. No request data reaches them, so no header injection path exists. | `Api/Versions/Retirement.cs`, `Api/Versions/V1/VersionRetirement.cs` | Low | Not needed | mitigated |
| S-002 | The middleware parses the version segment with the parser that routing uses. Every alias that routing serves as v1 gets the headers. | `Api/Versions/RetirementHeaders.cs` | Low | Tests and live probes of `v1.0`, `v01`, and `V1` | mitigated |
| S-003 | The parser reads the whole segment, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `Api/Versions/RetirementHeaders.cs` | Low | `RetirementHeaderTests.OtherPathsCarryNoHeader` | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement` refuses a sunset not after the deprecation, so a bad declaration fails on the first request. | `Api/Versions/Retirement.cs` | Low | `RetirementTests` | mitigated |
| S-006 | `RetiringVersions` creates only classes that implement `IVersionRetirement` in the application parts. It never loads an assembly from request data. | `Api/Versions/RetiringVersions.cs` | Low | Not needed | mitigated |
| S-007 | No new package. The code uses the BCL and the `Asp.Versioning` parser the app already holds. | `Api/Api.csproj` | Low | Not needed | mitigated |
| S-008 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 error path skips the headers | Mitigated. The middleware sets the headers before routing. Tests and live probes check 404, 400, and 405. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000005 actions: auth, rate limits, and TLS before any shared deployment.
