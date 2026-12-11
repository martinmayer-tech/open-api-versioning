# Acceptance Evidence - 0000027-php-laravel-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new package. `composer audit` finds no advisory |
| Semantic correctness | Pass. 8 of 8 acceptance criteria map to tests in `tests/Feature/HardeningTest.php`, `tests/Unit/LoopbackHostTest.php`, `tests/System/ServeCommandTest.php`, and `tests/Unit/WorkflowTest.php` |
| Lint and typecheck | `php -l` passes on each changed file. `composer validate --strict` runs in CI |
| Test, clean clone at `ecb35f8` | 412 passed, 0 failed across seven components. Laravel line coverage 93.90% |
| Baseline | No baseline failures. No new failing suite |
| Build | `php artisan serve` starts on `127.0.0.1` and serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1. The live check found the malformed-URL 400 without `nosniff`, and the middleware moved first.

## Security

- Critical 0, high 0, medium 0, low 5. See `plan/current/security-report.md`.
- 6 findings of backlog 0000020 end fixed. ADR-0033 accepts the planted-routes point.

## Execution

- 8 of 8 criteria read `verified` against `artisan serve`. See `plan/current/verification-report.md`.
- NFR-001: the live server test measured p95 at 4.88 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/`, `src/php-laravel-versions/`, and the changelog.
- 1 cycle and 9 fixes. The main fix split an over-long ADR summary and made two passive sentences active.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
