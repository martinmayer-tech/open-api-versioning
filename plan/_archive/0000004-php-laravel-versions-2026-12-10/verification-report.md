# Verification Report - 0000004-php-laravel-versions

## What ran

- The agent exported `src/php-laravel-versions` from commit `ba63d92` into a scratch folder and ran `composer install`.
- It added a temporary `app/Versions/V3/routes.php` to the scratch copy. The repo holds no `V3`.
- It started the PHP built-in server on `127.0.0.1:18091` with `public/index.php` as the router.
- It sent real HTTP requests with `curl`, then stopped the server and confirmed the port closed.
- Before P3, the agent also ran `php artisan serve` from the repo copy and read user 2 in the v2 shape.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}` |
| REQ-001 AC-2 | `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND`, message `No user has id 999.` |
| REQ-001 AC-3 | `GET /api/v1/users/abc` | verified | 400, `error.code` `INVALID_ID`. A 19-digit id also returned 400 |
| REQ-002 AC-1 | `GET /api/v2/users/1` | verified | 200, body `{"id":1,"givenName":"Ada","familyName":"Lovelace"}` |
| REQ-002 AC-2 | `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3 | `GET /api/v2/users/abc` | verified | 400, `error.code` `INVALID_ID` |
| REQ-003 AC-1 | Add `app/Versions/V3/routes.php`, start the server, `GET /api/v3/users/2` | verified | 200, body `{"id":2,"fullName":"Turing, Alan"}`. No other file changed |
| REQ-003 AC-2 | `GET /api/v9/users/1` | verified | 404. JSON with `Accept: application/json`, HTML without it |
| REQ-003 AC-3 | `vendor/bin/phpunit --filter test_one_container_swap` | not-verifiable | The running app always binds `SeedUserService`. A fake service exists only inside a test, so the feature test is the only observation |

## Other observations

- `POST /api/v1/users/1` returned 405.

## NFR

- NFR-001: `LiveServerTest::test_latency_p95` measured p95 at 2.42 ms over 100 sequential requests on the build host, with OPcache on. The target is under 50 ms.
