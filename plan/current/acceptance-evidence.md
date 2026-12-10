# Acceptance Evidence - 0000010-python-fastapi-sunset

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency |
| Semantic correctness | Pass. 6 of 6 acceptance criteria map to tests in `test_v1.py`, `test_retirement.py`, and `test_lifecycle.py` |
| Lint and typecheck | No Python linter or type checker declared. The stack declares none |
| Test, clean clone at `2ba686e` | 216 passed, 0 failed across seven components. FastAPI line coverage of `app/` 100% |
| Baseline | No baseline failures. No new failing suite |
| Build | `pip install` and a uvicorn start pass |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 1 (`test_app_factory.py` unpacked the old two-item tuple from `discover_versions()`).

## Security

- Critical 0, high 0, medium 0, low 7. See `plan/current/security-report.md`.
- The header values come from constants, so no request data reaches a header.
- Every path that reaches v1, percent-encoded paths included, carries both headers.

## Execution

- 6 of 6 criteria read `verified` against a live uvicorn server. See `plan/current/verification-report.md`.
- REQ-002 AC-2 ran with a temporary `app/api/v3` package in a scratch copy. No other file changed.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: 7 changed docs under `docs/` and `src/python-fastapi-versions/`.
- 3 cycles and 13 fixes. The main fix: `Sunset` now says the app does not enforce the date.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
