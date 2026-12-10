# Security Report - 0000016-rust-axum-sunset

**Scope:** the change in this run: `src/retirement.rs`, `src/app.rs`, `build/discover.rs`, `src/versions/v1.rs`, `Cargo.toml`, and `Cargo.lock`. The reviewer ran live probes against the release binary on `127.0.0.1:18390` and `18391`.

## Findings

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The header values come from constants in the version file. No request data reaches them, so no header injection path exists. | `src/retirement.rs`, `src/versions/v1.rs` | Low | Not needed | mitigated |
| S-002 | The middleware matches the raw path against `/api/vN/` with its slash, so `/api/v10/` and `/api/v1x/` get no v1 headers. | `src/app.rs` | Low | `tests/retirement_headers.rs` | mitigated |
| S-003 | The middleware wraps the whole router, so the fallback 404 and the 405 keep the headers. | `src/app.rs` | Low | Tests and live probes | mitigated |
| S-004 | The headers reveal the retirement dates. They are public by design. | `GET /api/v1/*` | Low | Not needed | accepted |
| S-005 | `Retirement::new` is a `const fn` that refuses a sunset not after the deprecation. In a `const` it fails the build. | `src/retirement.rs` | Low | `tests/retirement.rs` | mitigated |
| S-006 | `httpdate` 1.0.3 becomes a direct dependency. It was already in `Cargo.lock` through `hyper`, so the lock gains no crate. CI scans `Cargo.lock` with OSV-Scanner. | `Cargo.toml` | Low | ADR-0020 scan | mitigated |
| S-007 | The two `expect` calls on `HeaderValue::from_str` run once at start on constant ASCII text. No request reaches them. | `src/app.rs` | Low | Not needed | mitigated |
| S-008 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 clock-bound test | Mitigated. Tests pin literal header values. |
| R-002 loose prefix match | Mitigated. S-002. |
| R-003 error path skips the headers | Mitigated. S-003. Tests and live probes check 404, 400, 405, and an unmapped v1 path. |

## Overall risk

Low. The change adds two static headers.

## Top actions before production

1. Add a retirement notice page and a `Link` header with `rel="sunset"`, as RFC 8594 suggests.
2. Keep the 0000007 actions: auth, rate limits, and TLS before any shared deployment.
