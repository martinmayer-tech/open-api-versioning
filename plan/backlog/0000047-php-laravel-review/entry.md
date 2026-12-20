---
title: "Backlog Entry: 0000047 - PHP Laravel review findings"
summary: "Verified engineering, coverage, and security findings for PHP Laravel, for pickup by roadmap row 27."
status: "open"
priority: "high"
theme: "code-improvement"
---
# Backlog Entry: 0000047 - PHP Laravel review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/php-laravel-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 93.90% (77/82 lines, 25/26 methods) via `php -d pcov.enabled=1 vendor/bin/phpunit --coverage-text --coverage-clover=<scratchpad>/php-clover.xml` (PCOV 1.0.11, PHP 8.3.6). The only uncovered class is `App\Console\ServeCommand` (0/5 lines).
- Tests: 59 pass / 0 fail, 254 assertions, same command (`OK (59 tests, 254 assertions)`).
- `composer audit --locked`: exit 1, 26 advisories (8 high, 14 medium, 4 low). `composer validate --strict`: valid. Local Composer is 2.8.12, not the 2.11.4 that CI pins.
- Findings: high 1, medium 0, low 5, info 3.

### Findings
| ID | Severity | Category | Location (file:line) | Finding | Evidence | Suggested fix |
|----|----------|----------|----------------------|---------|----------|---------------|
| PHP-01 | high | security | src/php-laravel-versions/composer.lock (symfony/* 7.4.26, guzzlehttp/guzzle 8.6.5) | The locked dependencies carry 26 advisories published 2026-12-16, after the lock was last changed on 2026-12-10. `composer audit` exits 1, so the CI step "Scan for known vulnerabilities" (.github/workflows/php-laravel-versions.yml:57-58) fails on the next run. Most advisories are in parts the app does not use (mailer, mime, HttpCache, session handlers, UriSigner). symfony/http-foundation parses every request, and CVE-2026-149603 (FileBag multipart, high) and CVE-2026-149602/149622 (forwarded headers, medium) are in that path. Whether they can be exploited here is unverified: there is no upload handling and no trusted proxies are configured. | `composer audit --locked` -> exit=1; severity counts `[high] => 8 [medium] => 14 [low] => 4`; e.g. `symfony/http-foundation | high | CVE-2026-149603 ... Crafted Multipart Requests Make FileBag Create Uploaded Files That Point to Any Server File | ... >=7.4.0,<7.4.27`; `guzzlehttp/guzzle | high | ... >=8.0.0,<8.8.1` | `composer update 'symfony/*' guzzlehttp/guzzle --with-all-dependencies` to symfony >=7.4.27 and guzzle >=8.8.1. Re-run `composer audit` and the suite, then commit the lock. |
| PHP-02 | low | engineering | src/php-laravel-versions/bootstrap/app.php:15 | `AddRetirementHeaders` is appended, so it sits inside the framework's global `ValidatePathEncoding`. The malformed-URL 400 under `/api/v1/` therefore has no `Deprecation` or `Sunset` header. The contract says every response under `/api/v1/` carries both, errors included (docs/interface-contract.md:39). No test covers this case. | `curl -i /api/v1/users/%FF` -> `HTTP/1.0 400`, headers contain `X-Content-Type-Options: nosniff` but no `Deprecation`/`Sunset`; `/api/v1/users/%C3%A9` -> 400 with `Deprecation: @1796083200` | Prepend `AddRetirementHeaders` next to `SecurityHeaders`. Add a RetirementTest case for `/api/v1/users/%FF`. |
| PHP-03 | low | coverage | src/php-laravel-versions/app/Console/ServeCommand.php:14-21 | PCOV measures 0% for ServeCommand. The only test (tests/System/ServeCommandTest.php:13) runs `artisan serve --host=0.0.0.0` in a child process, which PCOV does not track. Nothing tests the loopback success path (`return parent::handle();`, line 21). Manual check: `--host=127.0.0.1` and `--host=localhost` start the server (timeout 124), and `0`, `0.0.0.0`, `::`, `[::]`, `LOCALHOST` and `::ffff:127.0.0.1` exit 2. | Coverage report: `Classes: 93.75% (15/16) ... Lines: 93.90% (77/82)`, and ServeCommand is the only class missing from the per-class list | Add an in-process Feature test: `$this->artisan('serve', ['--host' => '0.0.0.0'])->assertExitCode(2)` covers lines 14-18. Cover the loopback branch with a test subclass that stubs `parent::handle()`, or move the guard into a method that a test can call. |
| PHP-04 | low | engineering | src/php-laravel-versions/docs/test-coverage.md:3 | The coverage doc is stale. It claims full coverage of a smaller code base and predates ServeCommand. | `**Line coverage of app/:** 100.00%, 62 of 62 lines` vs measured `77/82` (93.90%) | Update to the measured figure and name ServeCommand as the gap (CLAUDE.md rule 7). |
| PHP-05 | low | engineering | src/php-laravel-versions/README.md:9-31 | The README layout does not match the code. It lists only `AddRetirementHeaders.php` under `Http/` and has no `Console/` folder, so `app/Http/SecurityHeaders.php`, `app/Console/ServeCommand.php` and `app/Console/LoopbackHost.php` are missing. `tests/System/` is described as "live server tests" only, but it also holds ServeCommandTest. | README.md:14-15 `Http/\n    AddRetirementHeaders.php     global middleware for the retirement headers` | Add the three files and correct the tests description. |
| PHP-06 | low | security | .github/workflows/php-laravel-versions.yml:5,11,23 | The workflow triggers on `main` and `master`, but `cancel-in-progress` spares only `refs/heads/main`. The repo has no `master` branch (`git branch -r` lists only `origin/main` besides feature branches), so the trigger is dead config. If a `master` branch is ever pushed, its runs can still be cancelled, which conflicts with ADR-0029 ("A run on main is never cancelled"). The same pattern appears across all workflows (20 `master` hits in .github/workflows). | `branches: [ main, master ]`; `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from both triggers (and from WorkflowTest if pinned). This is a repo-wide change, so coordinate across workflows. |
| PHP-07 | info | security | src/php-laravel-versions/bootstrap/app.php:12-16 | The app has no request `Host` allowlist. A foreign Host gets a 200. ADR-0029 makes the check conditional ("where a finding names the Host header"), and backlog 0000020 / ADR-0033 named no Host finding, so this is a gap in parity with ADR-0034 (ASP.NET) and ADR-0036 (axum), not a baseline breach. ADR-0010:48 already accepts framework CORS `Access-Control-Allow-Origin: *` on `api/*`, so a Host check alone would add little against DNS rebinding. | `curl -i -H 'Host: evil.example' http://127.0.0.1:8765/api/v1/users/1` -> `HTTP/1.1 200 OK ... {"id":1,"name":"Ada Lovelace"}` | Optional: a prepended middleware that answers 400 unless the host is `localhost`, `127.0.0.1` or `[::1]`, to match ADR-0034/0036. Record it in an ADR. |
| PHP-08 | info | security | .github/workflows/php-laravel-versions.yml:34,39 | Both actions are pinned to 40-character SHAs with release comments (`# v4.4.0`, `# 2.40.0`). Whether each SHA matches its named tag is unverified: the GitHub API is not reachable from this session (HTTP 403). | `actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0`; `shivammathur/setup-php@eb7c497e18156a6bbabfef1d3a82760b9eda3962 # 2.40.0` | Check with `gh api repos/actions/checkout/commits/v4.4.0 --jq .sha` (and the same for setup-php 2.40.0). |
| PHP-09 | info | engineering | src/php-laravel-versions/tests/System/LiveServerTest.php:82 | The latency test writes to STDERR, and the line lands in the middle of PHPUnit's progress output. | `fwrite(STDERR, sprintf("p95 = %.2f ms\n", $durations[94]));` -> `........p95 = 13.10 ms` | Put the figure in the assertion message, or log it only on failure. |

### Not findings
- ADR-0033 accepted these, so the review did not refile them. S-008: a planted `V*/routes.php` runs at boot. A bare `php -S 0.0.0.0` bypasses the serve check, and the README warns about it at line 60.
- Other documents accepted these. Framework CORS `*` on `api/*` (ADR-0010:48). HTML 404/405 bodies for unknown routes and methods (interface-contract.md:29-31). `{"message":"Malformed URL."}` 400 body (interface-contract.md:35). Leading zeros (`/api/v1/users/0001` -> 200) stay for the shared contract (ADR-0033 S-007).
- nosniff header and removal of X-Powered-By on 200, 400, 404, 405 and the malformed-URL 400: verified live and in HardeningTest.
- `UserId` pattern `/^[0-9]{1,18}\z/` rejects `-1`, ` 1`, `1%0A` and 19+ digits. The 18-digit maximum returns 404 with no overflow.
- `InvalidUserId::echo` caps at 64 bytes on a UTF-8 boundary. Invalid UTF-8 never reaches it, because `ValidatePathEncoding` answers 400 first (`%C3`, `%FF`).
- Both exceptions implement `ShouldntReport`, and `APP_DEBUG=false` in phpunit.xml: no stack traces in error bodies. No `.env` file, no APP_KEY, no credentials in the component (`grep` for key/secret/password/token is clean outside framework cache).
- LoopbackHost allows only `localhost`, `127.0.0.0/8` and `::1`. It rejects `0`, `::`, `[::]`, `LOCALHOST` and IPv4-mapped addresses, which is conservative. Framework `getHostAndPort` feeds the same value to the guard and to `serverCommand`, so the review found no parse mismatch. (`[::1]` failed to bind here only because the sandbox has no IPv6.)
- Retirement headers: `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` match ADR-0021. The prefix check uses `rawurldecode` to match router decoding. The `Retirement` constructor rejects sunset <= deprecation.
- Version discovery: anchored `^V([0-9]+)$`, natural sort, and V1/V2 folders stay independent. The two duplicated lines in each controller follow the component.yml exception "No version folder references another".
- AppServiceProvider:17 disables `/storage` routes, and StorageRoutesTest covers it.
- CI: `permissions: contents: read`, `persist-credentials: false`, runner `ubuntu-26.04`, PHP 8.3 minor and Composer 2.11.4 pinned and checked, `composer validate --strict`, `composer audit`, 90% coverage gate, 10-minute timeout. No `${{ github.event.* }}` interpolation in run steps. `allow-plugins: {}` and no composer scripts.
- The repo commits composer.lock with a content-hash. Git ignores and does not track the generated folders (`vendor/`, `storage/framework/views/*.php`, `bootstrap/cache/*.php`, `.phpunit.result.cache`).

## Suggested Action

Roadmap row 27 (`0000039-php-laravel-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
