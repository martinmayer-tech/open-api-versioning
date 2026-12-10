# Test Coverage - python-fastapi-versions

**Line coverage of `app/`:** 98% (87 tests, P2 full suite run). The subprocess tests run `app/__main__.py`, which in-process coverage does not count.

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `tests/unit` | unit | `UserService`, `Retirement`, the app factory, the launcher, and the locks and workflow |
| `tests/api` | API | v1 and v2 endpoints, the retirement and security headers, id bounds, and discovery through `TestClient` |
| `tests/system` | system | A live uvicorn process, the launcher process, and latency |

## Target

90% line coverage or more for `app/`. Run `.venv/bin/pytest --cov=app` to measure it.
