# Acceptance Evidence - 0000004-php-laravel-versions

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. The PHP prefer and avoid list holds no entries yet |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests tagged `Covers REQ-nnn AC-n` |
| Lint (`composer validate --strict`) | Pass |
| Typecheck | No static analyser in the declared stack |
| Test, clean clone | 104 passed, 0 failed across four components. Laravel line coverage of `app/` 100.00%, 32 of 32 lines |
| Baseline | No baseline failures. No new failing suite |
| Dependency audit (`composer audit`) | No advisory |
| Build | `composer install` and the built-in server start pass |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1 (security S-001, the `/storage` routes).

## Security

- Critical 0, high 1 (mitigated), medium 3, low 6, informational 7. See `plan/current/security-report.md`.
- S-001 (high): with no `config/` folder, Laravel served the local disk at `/storage`, and an empty `APP_KEY` made its signatures forgeable. `src/php-laravel-versions/app/Providers/AppServiceProvider.php:17` turns that off. `StorageRoutesTest` guards it, and a live `PUT /storage/probe.txt` returned 404.
- S-002: `.gitignore` now lists `.env` and `/storage/app/`.
- S-003: a non-loopback bind exposes the server. Both `php artisan serve` and the README command bind `127.0.0.1`.
- S-004: framework CORS defaults allow any origin on `api/*`. ADR-0010 accepts this for synthetic read-only data.

## Execution

- 8 of 9 criteria read `verified` against the PHP built-in server. See `plan/current/verification-report.md`.
- REQ-003 AC-1 ran with a temporary `V3` folder in a scratch copy. No other file changed.
- REQ-003 AC-3 is `not-verifiable` by a live run. The app always binds `SeedUserService`, so `tests/Feature/VersionLoadingTest.php` holds the only observation.
- No check reported a missing program. P2 installed `php8.3-pcov` from the package mirror to measure coverage.

## Docs edit pass

- Scope: 14 changed docs under `docs/` and `src/php-laravel-versions/`.
- 1 cycle and 0 fixes. `prose-check.mjs check` exited 0 on the Markdown docs.
