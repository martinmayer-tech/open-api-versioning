# Security Report - 0000039-php-laravel-improvement

A fresh-context subagent reviewed the diff and probed a live server. The P3 rework fixed S1 to S4.

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|-----------|
| S1 | Framework CORS sent `Access-Control-Allow-Origin: *`, so any page could read the API | `src/php-laravel-versions/bootstrap/app.php` | Medium | Fixed. The app removes `HandleCors` and sends no CORS header. `tests/Feature/CorsTest.php` |
| S2 | The host rule accepted any port length and port 0 | `src/php-laravel-versions/app/Http/TrustedHost.php` | Low | Fixed. Only ports 1 to 65535 pass |
| S3 | A refused v1 request lost its retirement headers | `src/php-laravel-versions/bootstrap/app.php` | Low | Fixed. `AddRetirementHeaders` wraps `TrustedHost` |
| S4 | The refusal answered with an HTTP/1.0 status line | `src/php-laravel-versions/app/Http/TrustedHost.php` | Low | Fixed. The response takes the request protocol |
| S5 | `serve --host=127.0.0.2` starts, then refuses its own host | `src/php-laravel-versions/app/Console/LoopbackHost.php` | Low | Accepted in ADR-0039. It harms only the person who chose the host |
| S6 | A second `Host` header gets no 400 | PHP built-in server | Low | Accepted in ADR-0039. The server checks and routes the same value |

## Coverage of the review areas

- Injection points: the host check matches the whole value with an anchored pattern. Absolute-form request lines, `X-Forwarded-Host`, `Forwarded`, a trailing dot, userinfo, and bare IPv6 all fail or keep the checked host.
- Credential handling: no secret in the component or the diff.
- Path traversal: no file access from input.
- Dependency risk: `composer audit --locked` exits 0. symfony 7.4.27 and guzzle 8.8.1 clear the 26 advisories.
- Data exposure: no CORS header, and a foreign host gets 400.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 framework behaviour after the update | Mitigated. 108 tests pass |
| R-002 host check rejects the test client | Mitigated. PHPUnit sends `localhost` |
| R-003 a later advisory | Open by design. CI audits each push |

## Overall risk

Low. No critical or high finding. Before production use: auth and rate limits, which ADR-0004 keeps out of scope.
