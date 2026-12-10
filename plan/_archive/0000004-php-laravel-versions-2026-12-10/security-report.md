# Security Report - php-laravel-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Wave:** not waved
**Version:** 0.4.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low for the stated local prototype use. P3 fixed S-001 and S-002. Medium for production use.
**Components Reviewed:** php-laravel-versions.
**Review Scope:** code review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 1, medium 3, low 6, informational 7.

The app serves two read-only routes per version over a hard-coded in-memory dataset. It has no database, no outbound calls and no credentials. ADR-0004 accepts the lack of auth. No request value reaches the file system through the app code.

The review found one problem outside the app code. The project has no `config/` folder and no `APP_KEY`. Laravel 13 then registers a `storage` route from its own default disk settings. With an empty signing key, an attacker can forge the route signature. The review confirmed an unauthenticated file write and read against a local server. ADR-0004 does not cover this surface. The reviewer deleted the probe file afterwards.

The reviewer ran the checks on PHP 8.3.6 with Laravel v13.46.0. The reviewer checked every file:line cite below with `grep -n`.

## Findings

All paths sit under `src/php-laravel-versions/` unless they start with `.github/` or `vendor/`.

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | auth | php-laravel-versions | Laravel registers `GET /storage/{path}` and `PUT /storage/{path}` for the `local` disk (`vendor/laravel/framework/config/filesystems.php:33-36` sets `serve` to true. `vendor/laravel/framework/src/Illuminate/Filesystem/FilesystemServiceProvider.php:111` and `:119` add the routes). Both routes need a relative signature. The signing key is `app.key` (`vendor/laravel/framework/src/Illuminate/Routing/RoutingServiceProvider.php:81`), which reads `env('APP_KEY')` (`vendor/laravel/framework/config/app.php:129`). With no key, the key is null. `hash_hmac` in `vendor/laravel/framework/src/Illuminate/Routing/UrlGenerator.php:485-486` then uses an empty string. Anyone can compute a valid signature. The reviewer sent `PUT /storage/probe.txt?upload=1&signature=<HMAC with empty key>` and got 204. A signed `GET` then returned the file. The files land in `storage/app/private`. The route is absent from `docs/openapi-spec.yaml` and from ADR-0004. A caller on a reachable port can write unbounded data and fill the disk. The app never serves this directory as code, so remote code execution is not shown. | Set `APP_KEY` before any run and fail the boot when it is empty. Also add `config/filesystems.php` with `serve` set to false on the `local` disk, because the app stores no files. Add a feature test that expects 404 for both routes. | mitigated in P3: `AppServiceProvider` sets `filesystems.disks.local.serve` to false (`app/Providers/AppServiceProvider.php:17`). `StorageRoutesTest` expects no storage route and a 404 on `PUT /storage/probe.txt`. The app uses no encryption, so it needs no `APP_KEY` |
| S-002 | medium | config | php-laravel-versions | `.gitignore:1-4` lists `/vendor/`, `/.phpunit.cache/`, `/.phpunit.result.cache` and `/coverage.xml`. It does not list `.env`. Fixing S-001 means adding an `APP_KEY` to a `.env` file. A developer could then commit the key. `git check-ignore` reports `.env` as not ignored. | Add `.env` and `.env.*` (keep `.env.example`) to `.gitignore` before the key work lands. | mitigated in P3: `.gitignore` lists `.env` and `/storage/app/` |
| S-003 | medium | config | php-laravel-versions | `php artisan serve` binds `127.0.0.1` and the reviewer confirmed that default. `README.md:47` and `:53` show the safe forms. `README.md:5` warns against exposure. No code stops `--host=0.0.0.0` or `php -S 0.0.0.0:8000`. With S-001 open, a non-loopback bind exposes an unauthenticated file write, not only synthetic reads. | Keep the README warning. Add a boot check that logs a warning on a non-loopback bind. Do not publish a Docker or deploy recipe until S-001 closes. | open |
| S-004 | medium | config | php-laravel-versions | Responses carry `Access-Control-Allow-Origin: *` on every `api/*` route. The framework default `vendor/laravel/framework/config/cors.php:18` covers `api/*` and `:22` allows every origin. The reviewer saw the header on `GET /api/v1/users/1` with a foreign `Origin`. Any web page that a developer opens can read the local API. The data is synthetic, so the impact today is small. The wildcard would also reach any future private route. | Add `config/cors.php` with an empty `allowed_origins` list, or document the wildcard as accepted in a new ADR. | accepted: the data is synthetic and read-only. ADR-0010 records the choice |
| S-005 | low | injection | php-laravel-versions | `app/Users/InvalidUserId.php:19` echoes the raw id into the message with `sprintf`. `JsonResponse` is built with options 0 (`vendor/laravel/framework/src/Illuminate/Http/JsonResponse.php:27`). So `json_encode` escapes quotes, backslashes and control bytes but not `<`, `>` or `&`. A request for `/api/v1/users/abc%3Cscript%3E%22` returned `"The id \"abc<script>\"\" is not an integer."`. The string cannot leave the JSON value, so JSON injection fails. The type is `application/json`, so a browser does not run it. The server does not log this error (`ShouldntReport`, line 10), so log injection does not apply. The echo has no length cap. A 6000 byte id came straight back. | Cap the echoed value (for example 64 characters) or drop it. Optionally pass `JSON_HEX_TAG` to `ErrorBody::response` at `app/Users/ErrorBody.php:12`. | open |
| S-006 | low | config | php-laravel-versions | The response headers hold `Cache-Control` and `X-Powered-By: PHP/8.3.6` (from the PHP runtime) but no `X-Content-Type-Options: nosniff`. `app/Users/ErrorBody.php:12` and both controllers (`app/Versions/V1/UserController.php:18`, `app/Versions/V2/UserController.php:18`) add none. Combined with S-005, an old browser could sniff the body as HTML. | Add `nosniff` through middleware in `bootstrap/app.php:8` before any shared deployment. Set `expose_php` off. | open |
| S-007 | low | injection | php-laravel-versions | The id pattern at `app/Users/UserId.php:10` is `/^[0-9]{1,18}$/` with no `D` modifier. PHP lets `$` match before a final newline. The reviewer sent `/api/v1/users/1%0A` and got user 1. `0001` also returns user 1. Both are aliases of a valid id. The 18-digit cap holds: 18 digits stay below `PHP_INT_MAX` (19 digits), so the `(int)` cast at line 14 cannot overflow. A 19 or 20 digit id returns 400 with the text "is not an integer", which is misleading. | Use `/^[0-9]{1,18}\z/` or add the `D` modifier. Fix the message to say "not a valid id". | open |
| S-008 | low | injection | php-laravel-versions | `app/Providers/VersionServiceProvider.php:22` globs `app/Versions/V*/routes.php` and line 14 passes each file to `Route::prefix(...)->group()`, which includes the PHP file. Line 23 filters only the folder name. A planted `V9/routes.php` runs as code at boot. This needs write access to the source tree, so it equals any code change. This is risk R-004. | Review every new `V*` folder like code. Use branch protection with required reviews. | open |
| S-009 | low | auth | php-laravel-versions | `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` (`app/Versions/V1/routes.php:7`, `app/Versions/V2/routes.php:7`) have no auth and no rate limiting. The routes sit outside any middleware group, so no throttle applies. Anyone who reaches the port can enumerate ids. ADR-0004 accepts this for local use. The data is two synthetic records (`app/Users/SeedUserService.php:14-15`). | Keep the README warning. Add auth and throttling before any shared deployment and supersede ADR-0004. | accepted |
| S-010 | low | iac | php-laravel-versions | `.github/workflows/php-laravel-versions.yml:33` pins `actions/checkout` to `11d5960a...`. `git ls-remote` shows that SHA is the moving `v4` tag, so the comment names a floating major. Line 38 pins `shivammathur/setup-php` to `eb7c497e...`. The annotated tag `2.40.0` dereferences to that SHA, so it matches. Line 42 sets `tools: composer:v2`, which downloads the newest Composer 2 at run time. Line 26 uses `ubuntu-latest`. | Pin `checkout` to a full release SHA with the release in the comment. Pin the Composer version if reproducibility matters. | open |
| S-011 | informational | auth | php-laravel-versions | No `APP_KEY` and no `.env` exist. The app code never calls encryption, hashing, cookies, sessions or signed URLs (a grep of `app/` and `bootstrap/` finds none). `bootstrap/app.php:6-10` registers no web middleware, so no cookie or CSRF layer runs. Encryption would throw `MissingAppKeyException` on first use, so it fails closed. The one leak is the framework signed `storage` route in S-001. A grep of the reviewed files found no credential. | Fix S-001 so the missing key cannot become an empty signing key. | mitigated apart from S-001 |
| S-012 | informational | config | php-laravel-versions | With no `config/` folder and no `.env`, `app.debug` is `(bool) env('APP_DEBUG', false)` (`vendor/laravel/framework/config/app.php:45`) and `app.env` is `production` (`:32`). The framework supplies these defaults. A 404 and a malformed UTF-8 id (`/api/v1/users/%FF`) both returned generic HTML with no trace, path or environment data. `phpunit.xml:25-26` sets `testing` and debug false. An operator who sets `APP_DEBUG=true` would enable the Symfony debug page and expose stack traces. | Keep debug off. Do not add an `.env` with `APP_DEBUG=true` to shared hosts. | mitigated |
| S-013 | informational | injection | php-laravel-versions | No user input reaches the file system in app code. The glob root is `app_path('Versions')` (`app/Providers/VersionServiceProvider.php:13`) and the pattern at line 22 is fixed. The folder name must match `^V([0-9]+)$` (line 23). The only user-driven path handling is the framework `storage` route (S-001). That route throws `PathTraversalDetected` and returns 404. A request for `/storage/..%2f..%2fcomposer.json` returned 404. | None. | mitigated |
| S-014 | informational | config | php-laravel-versions | Writable runtime folders are `storage/framework/{cache/data,sessions,views}`, `storage/logs` and `bootstrap/cache`. Each holds a `.gitignore` that ignores its contents (for example `bootstrap/cache/.gitignore:1-2`). Generated `bootstrap/cache/packages.php` and `services.php` stay untracked. `storage/app` does not exist and `.gitignore:1-4` does not ignore it, so S-001 would leave untracked files. The document root is `public` (`public/index.php:7-9`), so `vendor/` and `storage/` are not web-reachable. | Add `/storage/app` to `.gitignore` or fix S-001 first. Use 755 folder modes. | accepted |
| S-015 | informational | dependency | php-laravel-versions | `composer audit` reported "No security vulnerability advisories found." The lock pins `laravel/framework` v13.46.0 (`composer.lock:1066-1067`), `symfony/http-foundation` v7.4.26 and `phpunit/phpunit` 12.5.48. `composer.json:26` sets `allow-plugins` to an empty list. So no Composer plugin runs. The advisory feed can lag, and the scan needs Packagist. | Keep the CI step. Record the date of this scan. | mitigated |
| S-016 | informational | iac | php-laravel-versions | The workflow sets `permissions: contents: read` (`.github/workflows/php-laravel-versions.yml:17-18`). It uses `pull_request` (line 4), not `pull_request_target`, and holds no secrets. It sets `persist-credentials: false` (line 35) and a 10 minute timeout (line 27). It uses no cache, so no cache poisoning applies. `composer audit` runs at line 51. | None. | mitigated |
| S-017 | informational | config | php-laravel-versions | `concurrency` with `cancel-in-progress: true` (lines 20-22) groups by ref. A second push to `main` can cancel the first run, so the earlier commit may lack an audit result. | Set `cancel-in-progress` to false for push events on `main`. | open |

## Dependency Audit

`composer audit` ran in `src/php-laravel-versions` and found no advisories. The review did not scan the PHP 8.3.6 runtime itself.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| laravel/framework | v13.46.0 | none | low | accept-risk |
| symfony/http-foundation | v7.4.26 | none | low | accept-risk |
| symfony/http-kernel | v7.4.26 | none | low | accept-risk |
| monolog/monolog | 3.13.0 | none | low | accept-risk |
| phpunit/phpunit (dev only) | 12.5.48 | none | low | accept-risk. Not shipped |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Forged signature writes or reads files | `PUT` or `GET /storage/{path}` with an HMAC made from an empty key | php-laravel-versions | medium | medium | Loopback bind by default, relative signature check | Empty `APP_KEY` makes the signature forgeable (S-001) |
| Disk fill | Repeated large `PUT` bodies to `/storage/{path}` | php-laravel-versions | low | medium | Loopback bind | No size limit, route should not exist (S-001) |
| Public exposure of a dev server | Operator binds `0.0.0.0` | php-laravel-versions | low | high | README warning, `127.0.0.1` default | No code check (S-003) |
| Cross-origin read of local API | A web page calls the loopback port | php-laravel-versions | medium | low | Synthetic data only | Wildcard CORS (S-004) |
| Injection through the id | Crafted path value in `INVALID_ID` | php-laravel-versions | low | low | JSON string escaping, JSON content type | No length cap, no `nosniff` (S-005, S-006) |
| Id enumeration | Scripted `GET` calls to `/api/vN/users/{id}` | php-laravel-versions | medium | low | Two synthetic records | No auth or rate limit (S-009) |
| Stray route folder runs code | Write access plants `app/Versions/V9/routes.php` | php-laravel-versions | low | medium | Name rule, code review | Branch protection only (S-008) |
| Secret committed to git | Developer adds `.env` with `APP_KEY` | php-laravel-versions | medium | medium | None | `.env` not ignored (S-002) |
| CI supply chain | Moved `v4` tag or new Composer 2 release | CI workflow | low | medium | SHA pins, read-only token | Floating tag and tool (S-010) |

## Risk Register Cross-Reference

| Row | Verdict | Evidence |
|-----|---------|----------|
| R-001 boot time | open | Not a security risk. This review did not measure latency. |
| R-002 PHPUnit pin | mitigated | `composer.json:11` pins `^12.5.48` and the lock holds 12.5.48. CI uses PHP 8.3 (workflow line 40). |
| R-003 dependency advisory | mitigated | `composer audit` is clean and CI runs it at workflow line 51. It guards only known advisories. |
| R-004 stray version folder | open | `app/Providers/VersionServiceProvider.php:22-23` enforces the name rule only (S-008). |
| A-001 Packagist reachable | open | Install and audit both need Packagist (workflow lines 48 and 51). |

The register has no row for S-001, S-002, S-003 or S-004. The register rates overall risk as medium and `src/php-laravel-versions/docs/risk.md` rates it low. Both ratings predate S-001.

## Recommendations

Ordered by priority (critical first):

1. Done in P3: the app turns off `serve` on the `local` disk, and a test expects 404 on `/storage/probe.txt` (S-001). Set `APP_KEY` before any feature uses encryption or signed URLs.
2. Done in P3: `.gitignore` lists `.env` and `/storage/app/` (S-002, S-014).
3. Done in P3: `docs/risk.md` holds the storage route row, and ADR-0010 records the CORS choice (S-004).
4. Close the CORS wildcard with a `config/cors.php` (S-004).
5. Harden the id handling. Use `\z` in the pattern, cap the echoed value and add `nosniff` (S-005, S-006, S-007).
6. Warn on a non-loopback bind and keep the README warning (S-003).
7. Pin `actions/checkout` to a release SHA and fix `cancel-in-progress` for `main` (S-010, S-017).
8. Before any shared deployment, add auth, throttling and TLS, and supersede ADR-0004 (S-009).
