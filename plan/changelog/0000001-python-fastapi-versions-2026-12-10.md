# Changelog (0000001-python-fastapi-versions, 10 Dec 2026)

**Feature:** Python FastAPI versions prototype
**Version:** 0.1.0
**PR:** [#1](https://github.com/martinmayer-tech/open-api-versioning/pull/1). The north-star skill sets the link in its post-merge commit.

## What changed

- New component `src/python-fastapi-versions/`: a FastAPI app that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- `app/main.py` mounts every `app.api.vN` package by naming convention. A new version needs one new package and no other edit.
- One shared `UserService` reaches both versions through `Depends(get_user_service)`. A single `dependency_overrides` entry replaces it for every version.
- Unit, in-process API, and live `uvicorn` system tests. A GitHub Actions job runs them with a 90% coverage gate.
- Living docs under `docs/`, component docs, and ADRs 0001 to 0005.

## Why

The north star asks for prototypes that run major API versions in parallel, joined by injection and convention, with each version in its own files. This prototype is the first of seven and sets the shared users contract.

## Deviations

- `httpx2` replaces `httpx` for tests, because Starlette 1.10 deprecates `httpx` in its test client (ADR-0005).
- Each implementation subagent ran the test-writer, implementer, and refactor steps together.
- One fresh-context review covered the whole component in place of a per-requirement improvement loop.

## Validation results

- 26 tests pass in a clean clone. Line coverage of `app/` is 100%.
- `ruff`, `mypy`, and `pip-audit` report no issues.
- Live HTTP checks verified all 9 acceptance criteria.
- Security review: no critical or high finding. No auth or rate limiting, accepted for local use by ADR-0004.

## Skipped phases

None.
