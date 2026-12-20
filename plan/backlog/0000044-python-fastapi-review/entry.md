---
title: "Backlog Entry: 0000044 - Python FastAPI review findings"
summary: "Verified engineering, coverage, and security findings for Python FastAPI, for pickup by roadmap row 24."
status: "open"
priority: "medium"
theme: "code-improvement"
---
# Backlog Entry: 0000044 - Python FastAPI review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/python-fastapi-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 98.1% statements (155/158), 98% combined with branches (24 branches, 1 partial). Command: `COVERAGE_FILE=<scratch> pytest -p no:cacheprovider --cov=app --cov-branch --cov-report=term-missing`. It ran in a fresh Python 3.12.3 venv in the scratchpad (`pip install --require-hashes -r requirements-dev.lock`). The only missed lines are `app/__main__.py:3-7`, which run only in the subprocess tests.
- Tests: 87 passed, 0 failed (same command).
- Dependency audit: `pip-audit -r requirements.lock --require-hashes --disable-pip` and the same for `requirements-dev.lock` report "No known vulnerabilities found".
- Findings: high 0, medium 4, low 5, info 2.

### Findings
| ID | Severity | Category | Location | Finding | Evidence | Suggested fix |
|----|----------|----------|----------|---------|----------|---------------|
| PY-01 | medium | security | src/python-fastapi-versions/app/main.py:43-77 | No Host allowlist. The ADR-0029 baseline lists Host in (localhost, 127.0.0.1, [::1]). ADR-0030 has no Host finding, so the app has no Host check. This leaves the loopback app open to DNS rebinding from a browser. The data is read-only seed data, so the impact is small, but the app departs from the shared baseline. | Probe: `TestClient(create_app()).get("/api/v1/users/1", headers={"Host": "attacker.example"})` returns `200 {'id': 1, 'name': 'Ada Lovelace'}`. `grep -n TrustedHost app/` finds nothing. | Add `TrustedHostMiddleware(allowed_hosts=["localhost","127.0.0.1","[::1]"])` or a middleware that returns 400 with the contract error body. Add tests and record the decision in ADR-0030. Note: TestClient sends `testserver`, so the tests need a base_url on the allowlist. |
| PY-02 | medium | engineering | src/python-fastapi-versions/app/main.py:15, 20-27 | Known gap 1: discovery skips a misnamed version folder with no log, warning or error. A typo such as `V3`, `v3_beta` or `version4` makes the version vanish, and it 404s. The tests treat the silent skip as intended (tests/api/test_discovery.py:50-55). | `VERSION_PACKAGE = re.compile(r"v[0-9]+")` and `if module.ispkg and VERSION_PACKAGE.fullmatch(module.name)`. Probe with packages `V3`, `v3_beta` and `version4` that each export `router`: `discover_versions()` yields only `v1, v2`. Each `/api/<name>/ping` returns 404. No warnings or log records. | Log a warning (or raise at startup) for any subpackage of `app.api` that does not match `vN`. Add a test that asserts the warning with `caplog`. |
| PY-03 | medium | engineering | src/python-fastapi-versions/app/main.py:30-33 | A `vN` package with no `router` attribute is dropped silently. A `RETIREMENT` that is not a `Retirement` is also dropped silently. In the second case a retiring version is served with no `Deprecation` or `Sunset` header. | `router = getattr(package, "router", None)` ... `if isinstance(router, APIRouter): yield ... retirement if isinstance(retirement, Retirement) else None`. Probe: package `v5` exporting `routes` is not mounted. Package `v6` with `RETIREMENT={'sunset':'2027'}` is mounted, and `/api/v6/ping` returns 200 with `Sunset: None`. | Raise at startup (or log an error) when a `vN` package lacks an `APIRouter` named `router`, or declares a `RETIREMENT` of the wrong type. Test both cases. |
| PY-04 | medium | coverage | src/python-fastapi-versions/tests/api/test_discovery.py:75-80 | Known gap 2: the version isolation test is a substring scan of the source, not a check of module isolation. Relative imports, `from app.api import v2` and dynamic imports pass it. | `assert f"app.api.{other}" not in path.read_text(), path`. Scratch check: `'from app.api import v2'`, `'from ..v2 import users'` and `importlib.import_module('app.api.' + 'v2')` each pass the string check. Only `from app.api.v2 import router` fails it. | In a fresh subprocess, `import app.api.v1` and assert `"app.api.v2" not in sys.modules`, and the reverse. Today this returns False, so the test would pass. Or parse imports with `ast`, resolve relative imports, or use an import-linter contract. |
| PY-05 | low | security | src/python-fastapi-versions/app/main.py:59-75 | An unhandled exception gives a 500 with no `X-Content-Type-Options: nosniff` and no retirement headers. `@app.middleware("http")` runs inside Starlette's `ServerErrorMiddleware`, so the outer 500 response skips both. This breaks the "every response" rule of ADR-0029 (no route raises today). | Probe: a route under `/api/v1/boom` that raises `RuntimeError` gives `500 {'content-length': '21', 'content-type': 'text/plain; charset=utf-8'}`, with no nosniff and no Sunset. | Register a handler for `Exception` that returns the error body with nosniff, or wrap the app in a pure ASGI middleware outside `ServerErrorMiddleware`. Add a test. |
| PY-06 | low | coverage | src/python-fastapi-versions/app/main.py:32 ; app/__main__.py:3-7 | Untested branches: the `isinstance(router, APIRouter)` false path (a `vN` package with no router), and the non-`Retirement` path of line 33. `__main__.py` shows 0% in process. It runs only in the subprocess tests and is not counted. | Coverage output: `app/main.py 42 0 12 1 98% 32->28` and `app/__main__.py 3 3 0 0 0% 3-7`. | Add discovery tests for a package with no router and a bad `RETIREMENT` (see PY-03). Optionally set `COVERAGE_PROCESS_START` so the subprocess tests count toward coverage. |
| PY-07 | low | engineering | src/python-fastapi-versions/app/main.py:47 ; pyproject.toml:3 ; component.yml:5 | The app version is hard-coded in three places, so they can drift. | `version="0.3.0",` (main.py) ; `version = "0.3.0"` (pyproject) ; `version: "0.3.0"` (component.yml). | Read it with `importlib.metadata.version("python-fastapi-versions")`, falling back when the package is not installed, or use one module constant. |
| PY-08 | low | engineering | src/python-fastapi-versions/app/main.py:15, 26 | The version pattern accepts leading zeros and `v0`. Packages `v1` and `v01` would both mount, as `/api/v1` and `/api/v01`, with an equal sort key. | `VERSION_PACKAGE = re.compile(r"v[0-9]+")`, `key=lambda name: int(name[1:])`. `fullmatch("v01")` and `fullmatch("v0")` both match. | Use `r"v[1-9][0-9]*"` and handle a rejected name as in PY-02. |
| PY-09 | low | engineering | src/python-fastapi-versions/tests/api/test_discovery.py:28-34 ; tests/api/test_retirement.py:32-37 ; tests/system/test_launcher_process.py:16-19 ; tests/system/test_live_server.py:18-21 | Duplicated test helpers: the `extra_api_path` fixture appears twice, and so does `_free_port`. | `def extra_api_path(tmp_path, monkeypatch)` in both API test files. `def _free_port() -> int:` in both system test files. | Move them into `tests/conftest.py` (or `tests/api/conftest.py` and `tests/system/conftest.py`). |
| PY-10 | info | security | .github/workflows/python-fastapi-versions.yml:5, 11, 23 | The workflow triggers on `master` as well as `main`, but the never-cancel guard names only `main`. A run on `master` could be cancelled. This only matters if a `master` branch exists (unverified). | `branches: [ main, master ]` and `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}`. | Drop `master` from the triggers, or add it to the guard. |
| PY-11 | info | engineering | .github/workflows/python-fastapi-versions.yml:25-50 ; pyproject.toml | CI runs no lint or type check, but `.ruff_cache` (0.16.9, 0.17.6) and `.mypy_cache` exist in the component, so these tools run locally. Neither tool is pinned in the dev lock or configured in pyproject. | `grep -nE 'ruff|mypy' pyproject.toml requirements-dev.lock .github/workflows/python-fastapi-versions.yml` finds nothing. | Optional: add ruff and mypy to the dev extra with hashes, plus a CI step. |

### Not findings
- CI hardening holds. The workflow has `permissions: contents: read`. Both `uses:` lines pinned by 40-char SHA with an exact release comment. It sets `persist-credentials: false`. It uses the `pull_request` trigger only (no `pull_request_target`). No `run:` step takes untrusted `${{ }}` input. It sets `timeout-minutes`, checks Python 3.12, installs with `--require-hashes` and runs OSV-Scanner on both locks. `test_supply_chain.py` asserts this.
- Supply chain: both locks carry sha256 hashes for every pin, and the runtime lock holds no test package. pip-audit is clean on both locks. ADR-0030 accepts the OSV image-by-tag point.
- Accepted in ADR-0030, not refiled: the 422 echoes the input (S-008), a direct `uvicorn` call skips the loopback guard (S-009), pip-audit is not in CI.
- `/docs`, `/redoc`, `/openapi.json` and `/docs/oauth2-redirect` all return 404. Both versions bound the id to 1..2147483647. nosniff is present on 200, 404, 422 and on unknown-route responses.
- Launcher: refuses non-loopback hosts (including `localhost.example.com`, `0.0.0.0`, `::`), validates the port range, strips brackets for IPv6, never reloads. Exit code 2 before any bind.
- `Retirement` rejects naive datetimes and sunset <= deprecation. The header formats match RFC 9745 and RFC 8594, and the prefix match stops at the version segment (`/api/v10`, `/api/v1x`).
- Import-time isolation holds today: importing `app.api.v1` alone does not load `app.api.v2`.
- No credentials found. The README run steps, layout and lock-update commands match the code. docs/test-coverage.md (98%, 87 tests) and docs/dependencies.md match the measured values.

## Suggested Action

Roadmap row 24 (`0000036-python-fastapi-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
