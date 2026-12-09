# Verification Report - 0000001-python-fastapi-versions

## What ran

- `uvicorn app.main:app` on `127.0.0.1:8765`, started from `src/python-fastapi-versions/.venv`, stopped after the checks.
- A second `uvicorn` on port `8766` with a temporary `app/api/v3/` package, stopped and the package removed after the check.
- A Python script that set one `dependency_overrides` entry and called both versions in process.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1: v1 shape | HTTP `GET /api/v1/users/1` | verified | 200, body holds `id` 1 and `name` "Ada Lovelace" only |
| REQ-001 AC-2: v1 unknown id | HTTP `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND`, non-empty message |
| REQ-001 AC-3: v1 bad id | HTTP `GET /api/v1/users/abc` | verified | 422 |
| REQ-002 AC-1: v2 shape | HTTP `GET /api/v2/users/1` | verified | 200, body holds `id`, `givenName`, and `familyName` only |
| REQ-002 AC-2: v2 unknown id | HTTP `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3: v2 bad id | HTTP `GET /api/v2/users/abc` | verified | 422 (same validator as v1, covered by `tests/api/test_v2.py`) |
| REQ-003 AC-1: new package mounts | Added `app/api/v3/__init__.py`, restarted, `GET /api/v3/ping` | verified | 200 `{"version": 3}`. `git status` listed only the new folder |
| REQ-003 AC-2: unknown version | HTTP `GET /api/v9/users/1` | verified | 404 |
| REQ-003 AC-3: one override for all | Script with one override entry | verified | v1 and v2 both returned user 5, Grace Hopper |
| OpenAPI paths | HTTP `GET /openapi.json` | verified | Paths hold `/api/v1/users/{id}` and `/api/v2/users/{id}` only |

No criterion is `not-verifiable`.
