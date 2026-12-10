# Security Report - 0000015-java-spring-sunset

**Scope:** the change in this run: `apiversions/RetirementHeaderFilter.java`, `apiversions/versions/Retirement.java`, `VersionRetirement.java`, and `apiversions/versions/v1/V1Retirement.java`. The reviewer ran live probes against the built jar on `127.0.0.1:18290` and `18291`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the version package. No request data reaches them, so no header injection path exists. | `apiversions/versions/Retirement.java`, `apiversions/versions/v1/V1Retirement.java` | Low | Not needed | mitigated |
| S-002 | The filter parses the version segment with the app's `ApiVersionStrategy`. Every alias that Spring serves as v1 gets the headers. | `apiversions/RetirementHeaderFilter.java` | Low | Tests and live probes of `v1.0` and `v01` | mitigated |
| S-003 | The parser reads the whole segment, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `apiversions/RetirementHeaderFilter.java` | Low | `RetirementHeaderTest.otherPathsCarryNeitherHeader` | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement` refuses a null time and a sunset not after the deprecation. The filter refuses a bean outside a version package and a second bean for one version. A bad declaration stops the app at start. | `Retirement.java`, `RetirementHeaderFilter.java` | Low | `RetirementTest`, `RetirementHeaderFilterTest` | mitigated |
| S-006 | The filter catches only the parser's `IllegalStateException`. A malformed segment gets no header and the request goes on. | `apiversions/RetirementHeaderFilter.java` | Low | Live probe of `/api/v1x/` | mitigated |
| S-007 | No new dependency. The code uses `java.time` and Spring classes the app already holds. | `pom.xml` | Low | Not needed | mitigated |
| S-008 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 error path skips the headers | Mitigated. The filter sets the headers before the dispatcher. Tests and live probes check 404, 400, 405, and an unmapped v1 path. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000006 actions: auth, rate limits, and TLS before any shared deployment.
