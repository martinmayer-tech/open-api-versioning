# Test Coverage - python-fastapi-versions

**Line coverage of `app/`:** 98.6% (131 tests, P3 clean-clone run). The subprocess tests run `app/__main__.py`, which in-process coverage does not count.

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `tests/unit` | unit | `UserService`, `Retirement`, the app factory, the launcher, and the locks and workflow, including the ruff and mypy steps |
| `tests/api` | API | v1 and v2 endpoints, the retirement and security headers, the host rule, id bounds, and discovery through `TestClient`. `test_isolation.py` imports each version in a fresh process |
| `tests/system` | system | A live uvicorn process, the launcher process, and latency |

## Target

90% line coverage or more for `app/`. Run `.venv/bin/pytest --cov=app` to measure it. CI fails the build below 90%.
