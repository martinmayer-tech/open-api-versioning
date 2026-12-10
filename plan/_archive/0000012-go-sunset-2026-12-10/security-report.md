# Security Report - 0000012-go-sunset

**Scope:** the change in this run: `internal/versions/retirement.go`, `NewWith` and `retiring` in `internal/app/app.go`, and `internal/versions/v1/v1.go`. The reviewer ran live probes against the built server on `127.0.0.1:18170` and `18171`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the v1 package. No request data reaches them, so no header injection path exists. | `internal/versions/retirement.go`, `internal/versions/v1/v1.go` | Low | Not needed | mitigated |
| S-002 | The wrapper sits on v1's own mux entry, so every request that reaches the v1 handler gets the headers. Paths the mux routes elsewhere get none. | `internal/app/app.go` | Low | `app_test.go` and live probes | mitigated |
| S-003 | `/api/v10/` and `/api/v1x/` reach other mux entries, so they get no v1 headers. | `internal/app/app.go` | Low | `TestOtherVersionsCarryNoRetirementHeader` | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retire` panics on a bad name, a zero time, a duplicate, or a sunset not after the deprecation, so a bad declaration fails at start-up. | `internal/versions/retirement.go` | Low | `retirement_test.go` | mitigated |
| S-006 | No new dependency. The code uses `time`, `strconv`, and `net/http` from the standard library. | `go.mod` | Low | Not needed | mitigated |
| S-007 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 error path skips the headers | Mitigated. The wrapper sets the headers before the version handler runs. Tests and live probes check 404, 400, and 405. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000003 actions: auth, rate limits, and TLS before any shared deployment.
