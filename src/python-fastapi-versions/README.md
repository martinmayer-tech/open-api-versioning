# python-fastapi-versions

A FastAPI prototype that serves two major API versions of one users contract side by side. Each version lives in its own package. The app finds each package by naming convention.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
app/
  main.py         app factory and version discovery
  deps.py         get_user_service provider
  core/users.py   User, UserService, in-memory repository
  api/
    v1/           router for /api/v1
    v2/           router for /api/v2
tests/
  unit/  api/  system/
docs/             component docs and OpenAPI spec
```

## How version discovery works

`app/main.py` scans `app.api` for packages named `v` plus digits. It imports each package and mounts its `router` under `/api/vN`. No central list of versions exists.

## How dependency injection works

Each route declares `Depends(get_user_service)`. The provider in `app/deps.py` returns one shared `UserService`. Tests replace it with `app.dependency_overrides[get_user_service]`. One override covers both versions.

## How version retirement works

A version package may export `RETIREMENT`. Its value is a `Retirement` from `app/core/lifecycle.py`, which holds the deprecation and sunset times. `create_app()` reads it. One middleware then adds `Deprecation` and `Sunset` to every response under that version's path. `app/api/v1/__init__.py` declares v1's dates (ADR-0021, ADR-0022).

## Add version 3

Create `app/api/v3/__init__.py` that exports `router`. Make no other edit.

## Run

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.lock
.venv/bin/pip install --no-deps -e .
.venv/bin/uvicorn app.main:app --reload
```

Call `http://127.0.0.1:8000/api/v1/users/1` to read a user. To run the tests, use `.venv/bin/pytest`.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
