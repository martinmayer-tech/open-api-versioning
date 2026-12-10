# Acceptance Evidence - 0000024-python-fastapi-security

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No package changes version. `pip-audit` found no known vulnerability |
| Semantic correctness | Pass. 9 of 9 acceptance criteria map to tests in `tests/api/test_hardening.py`, `tests/unit/test_launcher.py`, `tests/system/test_launcher_process.py`, and `tests/unit/test_supply_chain.py` |
| Lint and typecheck | The component declares no linter or type checker. `ruff check` shows one finding in `tests/unit/test_lifecycle.py`, unchanged from `main` |
| Test, clean clone at `3255861` | 372 passed, 0 failed across seven components. FastAPI line coverage 98.10% (155 of 158 lines) |
| Baseline | No baseline failures. No new failing suite |
| Build | `python -m app` serves both versions from a hashed install |
| Archetype gates | None installed, exit 0 |

Self-correction cycles: 0.

## Security

- Critical 0, high 0, medium 0, low 7. See `plan/current/security-report.md`.
- All 7 findings of backlog 0000017 end fixed. ADR-0030 accepts the 422 echo and the direct `uvicorn` bypass.

## Execution

- 8 of 9 criteria read `verified` against `python -m app` and fresh hashed installs. See `plan/current/verification-report.md`.
- REQ-002 AC-3 is `not-verifiable` on this host for `::1`, because the container has no IPv6 support. Unit tests cover the guard.
- NFR-001: the live server test kept its p95 assertion under 50 ms.
- No check reported a missing program.

## Docs edit pass

- Scope: the changed docs under `docs/` and `src/python-fastapi-versions/`.
- 1 cycle and 6 fixes. The main fix: the locks table in `dependencies.md` now names the README run steps as users of the dev lock.
- `prose-check.mjs check` and `docs-check.mjs check` exited 0.
