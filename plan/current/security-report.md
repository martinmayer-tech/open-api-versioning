# Security Report - 0000010-python-fastapi-sunset

**Scope:** the change in this run: `app/core/lifecycle.py`, the middleware in `app/main.py`, and `app/api/v1/__init__.py`. The reviewer ran live probes against uvicorn on `127.0.0.1:18150` to `18152`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the version package. No request data reaches them, so no header injection path exists. | `app/core/lifecycle.py`, `app/api/v1/__init__.py` | Low | Not needed | mitigated |
| S-002 | The middleware matches the decoded path. Percent-encoded paths such as `/api/%761/users/1` still get the v1 headers, so a client cannot reach v1 without them. | `app/main.py` middleware | Low | A live probe confirmed it | mitigated |
| S-003 | The prefix ends with a slash, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `app/main.py` | Low | `tests/api/test_retirement.py` checks both | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement` refuses naive times and a sunset before the deprecation, so a bad declaration fails at start-up. | `app/core/lifecycle.py` | Low | `tests/unit/test_lifecycle.py` | mitigated |
| S-006 | No new dependency. `email.utils` comes from the standard library. | `pyproject.toml` | Low | Not needed | mitigated |
| S-007 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-003. |
| R-003 middleware latency | Mitigated. The live p95 test passed. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000001 actions: auth, rate limits, and TLS before any shared deployment.
