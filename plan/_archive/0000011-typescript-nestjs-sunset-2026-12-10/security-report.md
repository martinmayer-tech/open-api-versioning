# Security Report - 0000011-typescript-nestjs-sunset

**Scope:** the change in this run: `src/versions/retirement.ts`, `loadRetirements` in `src/versions/load-version-modules.ts`, the middleware in `src/configure-app.ts`, and `src/versions/v1/version.module.ts`. The reviewer ran live probes against the built app on `127.0.0.1:18160` and `18161`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the version module. No request data reaches them, so no header injection path exists. | `src/versions/retirement.ts`, `src/versions/v1/version.module.ts` | Low | Not needed | mitigated |
| S-002 | Express routes without regard to case. The middleware lowers the path before it compares, so `/API/V1/` still gets the v1 headers. | `src/configure-app.ts` | Low | `test/api/retirement.spec.ts` and a live probe | mitigated |
| S-003 | The prefix ends with a slash, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `src/configure-app.ts` | Low | `test/api/retirement.spec.ts` checks both | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement` refuses an invalid date and a sunset not after the deprecation, so a bad declaration fails at start-up. | `src/versions/retirement.ts` | Low | `test/unit/retirement.spec.ts` | mitigated |
| S-006 | `loadRetirements` accepts only a `Retirement` instance, so a stray `RETIREMENT` value cannot set arbitrary headers. | `src/versions/load-version-modules.ts` | Low | `test/api/retirement.spec.ts` | mitigated |
| S-007 | No new dependency. The middleware uses the Node `http` types and the built-in `Date`. | `package.json` | Low | Not needed | mitigated |
| S-008 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 error path skips the headers | Mitigated. The middleware runs before the router. Tests and live probes check the 404 and 400 responses. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000002 actions: auth, rate limits, and TLS before any shared deployment.
