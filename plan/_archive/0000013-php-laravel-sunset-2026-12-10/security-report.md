# Security Report - 0000013-php-laravel-sunset

**Scope:** the change in this run: `app/Versions/Retirement.php`, `app/Versions/RetiringVersions.php`, `app/Http/AddRetirementHeaders.php`, `VersionServiceProvider::retirements`, `bootstrap/app.php`, and `app/Versions/V1/retirement.php`. The reviewer ran live probes against the built-in server on `127.0.0.1:18180` and `18181`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in `retirement.php`. No request data reaches them, so no header injection path exists. | `app/Versions/Retirement.php`, `app/Versions/V1/retirement.php` | Low | Not needed | mitigated |
| S-002 | The middleware decodes the path as the router does. Percent-encoded paths that reach v1 still get the headers. | `app/Http/AddRetirementHeaders.php` | Low | A live probe of `/api/%761/users/1` | mitigated |
| S-003 | The prefix ends with a slash, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `app/Versions/RetiringVersions.php` | Low | `tests/Feature/RetirementTest.php` | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement` refuses a sunset not after the deprecation, so a bad declaration fails at start-up. | `app/Versions/Retirement.php` | Low | `tests/Unit/RetirementTest.php` | mitigated |
| S-006 | The provider runs each `retirement.php` with `require`. Only files under `app/Versions/VN/` qualify, and only a `Retirement` value is kept. | `app/Providers/VersionServiceProvider.php` | Low | `tests/Feature/RetirementTest.php` checks a non-`Retirement` value | mitigated |
| S-007 | No new dependency. The code uses PHP `DateTimeImmutable`. | `composer.json` | Low | Not needed | mitigated |
| S-008 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 error path skips the headers | Mitigated. Global middleware sees the rendered 404, 400, and 405 responses. Tests and live probes check them. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000004 actions: auth, rate limits, and TLS before any shared deployment.
