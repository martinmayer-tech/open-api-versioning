---
title: "ADR 0040: FastAPI review findings closed"
summary: "Row 24 fixes all 11 findings of backlog entry 0000044. Discovery fails loudly, a subprocess test proves isolation, and a host rule guards the app."
status: "proposed"
component: "python-fastapi-versions"
version: "0.25.0"
---
# ADR-0040 - FastAPI review findings closed

**Feature:** 0000036-python-fastapi-improvement
**Decided by:** agent
**Date:** 2026-12-20T19:42:20Z

## Context

The code review sweep filed 11 findings for the FastAPI prototype in backlog entry 0000044. ADR-0037 recommends the FastAPI pattern, once two gaps close: discovery skips a misnamed version without a word, and the isolation test checks only a string. ADR-0038 sets the closure rule and the host rule.

## Decision

- PY-02, PY-03, PY-08: start-up fails and names any module under `app.api` that is not a package named `v`, then 1 to 9, then digits. It also fails on a version package with no `APIRouter` named `router`, or with a `RETIREMENT` that is not a `Retirement`.
- PY-04: a test imports each version package in a fresh process and fails if another version module loads.
- PY-01: a pure ASGI layer answers 400 with a JSON error body to a foreign host. It allows `localhost`, `127.0.0.1`, and `[::1]`, with a port from 1 to 65535.
- PY-05: the same ASGI layer wraps the whole app, so `nosniff` reaches every response, a 500 included. The retirement headers reach every v1 response.
- PY-07: the app reads its version from `pyproject.toml` in a source checkout, and from the package metadata once installed. CI installs only the locks, so a metadata-only read reports a placeholder there.
- PY-11: ruff and mypy join the dev lock with hashes and run in CI.
- PY-06, PY-09, PY-10: tests cover each branch, shared `conftest.py` files hold the helpers, and the workflow triggers on `main` only.
- Row 31 refreshes the FastAPI guard evidence in `evidence.json`, because the metrics component owns that file.
- The refactor moves code in `app/main.py`, so the wiring line ranges in `evidence.json` go stale. This run regenerates the comparison block from them and marks the FastAPI wiring figure provisional. Row 31 re-cites the ranges and adds `app/security.py`. The other options were an edit to `evidence.json`, which breaks data ownership, or a stale block, which fails the metrics CI check.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Log a warning for a misnamed package | Start-up never stops | Nobody reads a start-up log in a demo | ADR-0037 counts only a loud failure as a guard |
| Starlette `TrustedHostMiddleware` | Framework code | Runs inside the error handler, so a 500 skips it, and it answers plain text | The contract error body is JSON |
| An `ast` import scan for isolation | No subprocess | Misses dynamic imports | `sys.modules` sees every import path |

## Consequences

**Positive:**
- Both gaps that ADR-0037 named close, so the recommended pattern has its guard rails.
- The FastAPI prototype meets the shared host rule.

**Negative:**
- A helper package under `app.api` now stops start-up. A shared helper belongs in `app.core`.

**Risks:**
- `evidence.json` still lists the FastAPI loud-failure guard as missing until row 31.
- Until row 31, the FastAPI wiring figure counts stale line ranges. The rank holds, because FastAPI leads that column by 41 lines or more.

## Related ADRs

- ADR-0030 - related-to
- ADR-0037 - related-to
- ADR-0038 - related-to
