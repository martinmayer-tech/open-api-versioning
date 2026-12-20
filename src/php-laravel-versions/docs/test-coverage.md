# Test Coverage - php-laravel-versions

**Line coverage of `app/`:** 100.00%, 90 of 90 lines (target 90% or more)

**Test count:** 108 tests, all passing

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `tests/Unit/UserIdTest.php` | unit | The id parser, including signs, decimals, empty values, and 19 digits |
| `tests/Unit/LoopbackHostTest.php` | unit | The loopback rule behind `artisan serve` |
| `tests/Unit/WorkflowTest.php` | unit | The pinned runner, PHP minor, Composer release, action SHAs, and `main`-only triggers in CI |
| `tests/Unit/TrustedHostTest.php` | unit | The host rule: `localhost`, `127.0.0.1`, and `[::1]` pass in any case and with a port from 1 to 65535. Every other host fails, including `127.0.0.2`, a bare `::1`, port 0, port 65536, and an overlong port |
| `tests/Unit/SeedUserServiceTest.php` | unit | The two seed users and the unknown id |
| `tests/Unit/ErrorBodyTest.php` | unit | The 404 and 400 error bodies and the skipped log |
| `tests/Unit/VersionDiscoveryTest.php` | unit | The folder rule of `VersionServiceProvider::discover` |
| `tests/Unit/RetirementTest.php` | unit | The `Retirement` header formats, the GMT conversion, and the sunset-after-deprecation check |
| `tests/Feature/V1Test.php` | API | The v1 shape, the 404 body, and the 400 rejection |
| `tests/Feature/V2Test.php` | API | The v2 shape, the 404 body, and the 400 rejection |
| `tests/Feature/ContainerTest.php` | API | The singleton binding and the unknown version 404 |
| `tests/Feature/StorageRoutesTest.php` | API | No `/storage` route exists, and `PUT /storage/probe.txt` returns 404 |
| `tests/Feature/RetirementTest.php` | API | The v1 headers on 200, 404, 400, and 405 responses. No headers on v2, unknown versions, or near prefixes. A new version's `retirement.php` takes effect. A malformed v1 URL keeps both headers |
| `tests/Feature/VersionLoadingTest.php` | API | REQ-003: a new version folder mounts itself, one container swap replaces the service in every version, and other methods return 405 |
| `tests/Feature/HardeningTest.php` | API | `nosniff` and no `X-Powered-By` on 200, 400, and 404, and `nosniff` on the malformed-URL 400. The 64-byte echo cap on a character boundary. An id with a trailing newline gets a 400 |
| `tests/Feature/TrustedHostTest.php` | API | A foreign, missing, empty, or malformed host gets a JSON 400 with `nosniff`. The v1 refusal keeps `Deprecation` and `Sunset` and answers in the request protocol. Loopback hosts get 200 |
| `tests/Feature/CorsTest.php` | API | A cross-origin GET and a preflight get no CORS allow headers |
| `tests/Feature/ServeGuardTest.php` | API | `serve` runs in process. It refuses `0.0.0.0`, `[::]`, `::`, and a LAN address, and reaches the server step for loopback hosts |
| `tests/System/ServeCommandTest.php` | system | `artisan serve --host=0.0.0.0` exits with status 2 |
| `tests/System/LiveServerTest.php` | system | A live built-in server over real HTTP, including the NFR-001 p95 latency check (100 sequential requests). The assertion message carries the p95 figure |

## Target

90% line coverage or more for `app/` (NFR-002). Run `vendor/bin/phpunit --coverage-text` with PCOV to measure it.
