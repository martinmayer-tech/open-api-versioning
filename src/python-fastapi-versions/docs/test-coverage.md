# Test Coverage - python-fastapi-versions

**Line coverage of `app/`:** 100% (40 tests, P2 full suite run)

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `tests/unit` | unit | `UserService`, `Retirement`, and the app factory |
| `tests/api` | API | v1 and v2 endpoints, the retirement headers, and discovery through `TestClient` |
| `tests/system` | system | A live uvicorn process and latency |

## Target

90% line coverage or more for `app/`. Run `.venv/bin/pytest --cov=app` to measure it.
