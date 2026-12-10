# Verification Report - 0000010-python-fastapi-sunset

## What ran

- The agent started the component with `uvicorn app.main:app` on `127.0.0.1:18150` from commit `2ba686e`.
- For REQ-002 AC-2, it copied `app/` to a scratch folder, added a temporary `app/api/v3/__init__.py` with `RETIREMENT`, and served it on port 18151. The repo holds no `v3` package.
- It sent real HTTP requests with `curl`, then stopped each server and confirmed the port refused connections.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}`, `deprecation: @1796083200`, `sunset: Wed, 30 Jun 2027 23:59:59 GMT` |
| REQ-001 AC-2 | `GET /api/v1/users/999` and `/api/v1/users/abc` | verified | 404 and 422, both with the two headers |
| REQ-001 AC-3 | `GET /api/v2/users/1` and `/api/v9/users/1` | verified | 200 and 404, neither with a retirement header |
| REQ-002 AC-1 | `Retirement.headers()` | verified | The live v1 values match the RFC 9745 and RFC 8594 formats for the ADR-0021 dates |
| REQ-002 AC-2 | Add a `v3` package with `RETIREMENT`, start, `GET /api/v3/ping` | verified | 200, body `{"version":3}`, `deprecation: @1893456000`, `sunset: Wed, 01 Jan 2031 00:00:00 GMT`. No other file changed |
| REQ-002 AC-3 | `GET /api/v10/users/1` | verified | 404 with no retirement header |

## Other observations

- `HEAD /api/v1/users/1` and `OPTIONS /api/v1/users/1` returned 405 with both headers.
- `/api/%761/users/1` and `/api/v1/users/%31` served v1 with both headers. Starlette decodes the path before the middleware reads it.

## NFR

- NFR-001: `test_live_server.py` keeps its p95 assertion under 50 ms, and it passed in the full suite.
