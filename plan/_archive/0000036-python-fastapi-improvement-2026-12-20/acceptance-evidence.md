# Acceptance evidence (0000036)

## Checks

| Check | Result |
|-------|--------|
| Library audit | No avoided library. ruff and mypy join the dev lock with hashes |
| Requirement coverage | 10 of 10 criteria map to named tests in `tests/api` and `tests/unit` |
| Lint | `ruff check` passed. `ruff format --check` found 41 files formatted |
| Typecheck | `mypy` strict found no issues in 33 files |
| Tests | Full repo suite at P2: all eight suites passed. Clean clone of HEAD: FastAPI 131 passed at 98.62% line coverage, metrics 59 passed |
| Metrics drift guard | `cli.mjs --check` exits 0 |
| Archetype gates | none installed |

Self-corrections: 5. Each has a Rework line in the build log:
- the version mismatch
- the duplicate host and WebSocket scope
- the folder with no `__init__.py`
- the CI metadata gap
- the stale metrics ranges

## Security

No critical or high finding. The fresh-context review rated the overall risk low. It found three low issues, and the agent fixed each one test-first:
- `app/security.py` refuses two `Host` headers and closes a foreign WebSocket handshake with code 1008.
- `app/main.py` stops start-up on a folder under `app/api` with no `__init__.py`.

Accepted items: server-made 400s carry no `nosniff` (S-004), the 422 echo (S-005), and the console import error (S-006). OSV found no advisory in the 30 locked packages.

## Execution

- A live `python -m app` on 127.0.0.1 served `curl` requests.
  - Foreign hosts got 400 `HOST_NOT_ALLOWED` with `nosniff`, `Deprecation`, and `Sunset`.
  - Loopback hosts got 200.
- Three planted packages each stopped start-up with exit 1: a `v01`, a `v3` with no router, and a `v3` with a string `RETIREMENT`. Each error names the module.
- A raising v1 route returned 500 with all three headers.
- No criterion is `not-verifiable`. See `verification-report.md` for each one.

## Search evidence

No report named a missing program. ruff, mypy, pytest, uvicorn, curl, and node all ran.

## Docs edit pass

A fresh-context subagent reviewed 11 changed docs and the OpenAPI spec in 2 cycles. It fixed two claims about the retirement headers and one tense error. It also tightened the discovery list and one overview sentence. `prose-check.mjs` exited 0.

## Deviations

- The app reads its version from `pyproject.toml` in a checkout, because CI installs no package metadata (ADR-0040, PY-07).
- The FastAPI wiring figure of 40 lines is provisional. Roadmap row 31 re-cites the stale `evidence.json` ranges, which the metrics component owns.
