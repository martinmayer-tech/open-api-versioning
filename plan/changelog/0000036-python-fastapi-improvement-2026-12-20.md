# Changelog (0000036-python-fastapi-improvement, 20 Dec 2026)

**Feature:** FastAPI code improvement
**Version:** 0.25.0
**PR:** [#30](https://github.com/martinmayer-tech/open-api-versioning/pull/30). The north-star skill sets the link in its post-merge commit

## What changed

- An outer ASGI layer in `app/security.py` answers 400 `HOST_NOT_ALLOWED` to any host but `localhost`, `127.0.0.1`, or `[::1]`.
  - It also refuses two `Host` headers and closes a foreign WebSocket handshake.
- The same layer wraps the error handler, so `nosniff` and the v1 retirement headers reach a 500 too.
- Start-up stops with `VersionPackageError` on a bad module under `app.api`. That covers a bad name, a missing router, a wrong `RETIREMENT`, or a folder with no `__init__.py`.
- `tests/api/test_isolation.py` imports each version in a fresh process and checks which version modules load.
- CI runs `ruff check`, `ruff format --check`, and strict `mypy`, pinned with hashes. The workflow triggers on `main` only.
- The app version comes from `pyproject.toml`, and a test keeps it equal to `component.yml` and the spec.
- The API tests share one `conftest.py` fixture.

## Why

The code review sweep filed eleven findings for FastAPI, four of them medium. ADR-0038 requires each to end fixed or accepted. Two of them were the gaps that the comparison named before teams adopt the FastAPI pattern.

## Deviations

- The app reads its version from `pyproject.toml` in a checkout, not from package metadata alone. CI installs no metadata (ADR-0040).
- The metrics block shows a provisional FastAPI wiring figure of 40 lines. The `evidence.json` ranges went stale, and row 31 re-cites them.
- The P3 security review found three low gaps, and a P3 rework fixed them.

## Validation results

- All eight suites pass at P2. A clean clone of HEAD passes FastAPI with 131 tests at 98.62% line coverage.
- 10 of 10 acceptance criteria verified on a live server or by a run.
- Security review: 3 low fixed, 1 low and 3 informational accepted. None open above low.

## Skipped phases

None.
