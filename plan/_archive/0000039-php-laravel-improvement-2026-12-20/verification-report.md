# Verification Report - 0000039-php-laravel-improvement

## What ran

- The agent started `php artisan serve --host=127.0.0.1 --port=8124` at commit `54c14da` and sent real requests with curl. It stopped the server by process id afterwards.
- It ran `php artisan serve --host=0.0.0.0`.
- It ran `composer audit --locked` and PHPUnit with PCOV.
- It read the workflow triggers.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Run `composer audit --locked` | verified | Exit 0, no advisory |
| REQ-001 AC-2 | Run PHPUnit on the updated `vendor/` | verified | 97 tests pass |
| REQ-002 AC-1 | `GET /api/v1/users/%FF` | verified | 400 with `Deprecation` and `Sunset` |
| REQ-002 AC-2 | `GET /api/v2/users/%FF` | verified | 400 with no `Sunset` |
| REQ-003 AC-1 | `Host: evil.example` | verified | 400, `application/json`, `nosniff`, body `Host not allowed.` |
| REQ-003 AC-2 | `localhost:8124`, `127.0.0.1`, `[::1]:8124`, `LOCALHOST` | verified | 200 for each |
| REQ-004 AC-1 | PHPUnit with PCOV | verified | `ServeCommand` 6 of 6 lines. `app/` 100% of 88 lines |
| REQ-004 AC-2 | Read the workflow | verified | Both triggers read `branches: [ main ]` |
| REQ-004 AC-3 | Read the PHPUnit progress output | verified | No latency figure appears |

The serve guard also refused `0.0.0.0` with exit 2 on a real run.

## Rework check

After the U5 rework the agent started the server again on port 8126 and stopped it by process id afterwards.

| Check | Outcome | Evidence |
|-------|---------|----------|
| GET with `Origin: https://evil.example` | verified | No `Access-Control-*` header |
| OPTIONS preflight from that origin | verified | 200 with no `Access-Control-*` header, so a browser blocks the read |
| Foreign host on v1 | verified | 400 with `Deprecation` and `Sunset` |
