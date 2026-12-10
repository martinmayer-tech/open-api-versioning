# Acceptance Evidence - 0000013-php-laravel-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `tests/Unit/RetirementTest.php` and `tests/Feature/RetirementTest.php` |
| Lint and typecheck | The stack declares none. `composer validate --strict` runs in CI |
| Test, clean clone at `0003368` | 262 passed, 0 failed across seven components. Laravel line coverage of `app/` 100.00% |
| Baseline | No baseline failures. No new failing suite |
| Build | The PHP built-in server starts and serves both versions |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0. A container restart stopped the first live check and clean clone. Both reran and passed.

## Security

- Critical 0, high 0, medium 0, low 8. See `plan/current/security-report.md`.
- The header values come from constants, so no request data reaches a header.
- Every path that reaches v1, percent-encoded paths included, carries both headers.

## Execution

- 6 of 6 criteria read `verified` against a live PHP built-in server. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `app/Versions/V3` folder in a scratch copy. No other file changed.
- NFR-001: `LiveServerTest` kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: 11 changed docs under `docs/` and `src/php-laravel-versions/`.
- 2 cycles and 8 fixes. The main fix: the header descriptions now say times, not dates.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
