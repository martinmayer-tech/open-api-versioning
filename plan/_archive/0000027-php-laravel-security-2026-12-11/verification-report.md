# Verification Report - 0000027-php-laravel-security

## What ran

- The agent started `php artisan serve` on `127.0.0.1` in the component folder at commit `ecb35f8`. It sent real HTTP requests with `curl`, then stopped the server by process id.
- It ran `artisan serve` with `--host=0.0.0.0`, `--host=[::]`, and `SERVER_HOST=0.0.0.0`, and once with no host.
- It ran `composer audit` and the live server test with its p95 check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | A 200, a 400, a 404 for an unknown id, a 404 for `/nowhere`, and the malformed-URL 400 for `%FF` | verified | Each response carried `X-Content-Type-Options: nosniff`. None carried `X-Powered-By` |
| REQ-001 AC-2 | `GET /api/v1/users/` with a 200-byte id, then `/api/v2/users/abc` | verified | The 400 quoted 64 bytes then `...`. The `abc` body stayed unchanged |
| REQ-001 AC-3 | `GET /api/v1/users/1%0A` | verified | 400 with `INVALID_ID` |
| REQ-002 AC-1 | `artisan serve` with no host | verified | It printed `Server running on [http://127.0.0.1:8768]` and served 200 |
| REQ-002 AC-2 | `--host=0.0.0.0`, `--host=[::]`, and `SERVER_HOST=0.0.0.0` | verified | Exit 2 for each, with the host named in the error |
| REQ-002 AC-3 | `php artisan serve --host=0.0.0.0` | verified | Exit 2 before PHP starts |
| REQ-003 AC-1 | Read the workflow | verified | `ubuntu-26.04`, PHP 8.3, Composer 2.11.4, the version check, `composer audit`, and the `main` guard. The CI run on the PR confirms the job |
| REQ-003 AC-2 | Read each `uses:` line | verified | Both actions pin a full SHA with an exact release comment |

## Other observations

- The first live run found the malformed-URL 400 without `nosniff` and with `X-Powered-By`. Laravel raises it in a middleware that ran before the app's own. The fix put `SecurityHeaders` first.
- That 400 keeps Laravel's HTML error page. It is not part of the users contract.

## NFR

- NFR-001: the live server test measured p95 at 4.88 ms over 100 requests.
- NFR-002: the CI coverage gate checks 90% of lines.
