# Verification report (0000036)

## What ran

- `HOST=127.0.0.1 PORT=8731 .venv/bin/python -m app` from `src/python-fastapi-versions`, probed with `curl`, then stopped by its PID.
- `python -m app` on port 8732 from a scratch copy of `app/` with a planted package, one start per case.
- A `TestClient` script with `raise_server_exceptions=False` and a route that raises.
- `ruff check`, `ruff format --check`, `mypy`, and `pytest tests/api/test_isolation.py` from the component folder.

## Per criterion

| Criterion | Method | Outcome | Observation |
|-----------|--------|---------|-------------|
| REQ-001 AC-1: Foreign host | HTTP request | verified | `Host: evil.example`, `localhost:0`, and `localhost.:8731` got 400 with `{"error":{"code":"HOST_NOT_ALLOWED",...}}`, `nosniff`, `Deprecation`, and `Sunset` |
| REQ-001 AC-2: Loopback hosts | HTTP request | verified | `localhost:8731`, `127.0.0.1:8731`, `[::1]:8731`, and `LOCALHOST` got 200 with the v1 user and all three headers |
| REQ-001 AC-3: Headers on a 500 | In-process ASGI call | verified | A raising v1 route returned 500 with `nosniff`, `@1796083200`, and the `Sunset` date |
| REQ-002 AC-1: Misnamed package | CLI start | verified | A planted `app/api/v01` stopped start-up with exit 1 and `VersionPackageError: app.api.v01 is not a version package` |
| REQ-002 AC-2: Broken package | CLI start | verified | `v3` with no router and `v3` with `RETIREMENT = "soon"` each stopped start-up with a `VersionPackageError` that names `app.api.v3` |
| REQ-003 AC-1: Versions stay apart | Test run in fresh processes | verified | `tests/api/test_isolation.py` passed 4 of 4. Each test starts its own `sys.executable` process |
| REQ-003 AC-2: Planted import fails | Test run in fresh processes | verified | The planted `v9` case in the same file passed, so the helper reports a cross-version import |
| REQ-004 AC-1: Static checks pass | CLI | verified | `ruff check` passed, `ruff format --check` found 41 files formatted, and `mypy` found no issues in 33 files |
| REQ-004 AC-2: One version | CLI and a test | verified | `create_app().version` reads `pyproject.toml`, which a clean clone confirmed. `pyproject.toml`, `component.yml`, and the spec all read 0.4.0, and a test checks it |
| REQ-004 AC-3: Main only | File inspection | verified | `.github/workflows/python-fastapi-versions.yml` lists `branches: [ main ]` for both `pull_request` and `push` |

## Other observations

- `GET /api/v2/users/1` returned 200 with `nosniff` and no retirement headers.
- `GET /api/v1/users/0` returned 422. `GET /openapi.json` returned 404.
- `GET /api/v1/users/9` returned 404 with `USER_NOT_FOUND`, `nosniff`, and `Sunset`.
- The docs edit pass found one defect: `pyproject.toml` still read 0.3.0. A test-first fix set it to 0.4.0, which the build log records as a Rework line.
