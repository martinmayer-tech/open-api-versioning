# python-fastapi-versions

A FastAPI prototype that serves two major API versions of one users contract side by side. Each version lives in its own package. The app finds each package by naming convention.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
app/
  __main__.py     entry point for python -m app
  launcher.py     loopback-only uvicorn launcher
  main.py         app factory and version discovery
  deps.py         get_user_service provider and UserId bounds
  core/users.py   User, UserService, in-memory repository
  core/lifecycle.py  Retirement and its headers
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

A version package may export `RETIREMENT`. Its value is a `Retirement` from `app/core/lifecycle.py`. A `Retirement` holds the deprecation and sunset times. `create_app()` reads it. One middleware then adds `Deprecation` and `Sunset` to every response under that version's path. `app/api/v1/__init__.py` declares v1's dates (ADR-0021, ADR-0022).

## Add version 3

Create `app/api/v3/__init__.py` that exports `router`. Make no other edit.

## Run

```bash
python3 -m venv .venv
.venv/bin/pip install --require-hashes -r requirements-dev.lock
.venv/bin/python -m app
```

Call `http://127.0.0.1:8000/api/v1/users/1` to read a user. To run the tests, use `.venv/bin/pytest`.

`python -m app` binds to `127.0.0.1:8000` and never reloads. Set `HOST` and `PORT` to change the address. It refuses any address that isn't loopback, because the app has no auth (ADR-0004, ADR-0030). Use `uvicorn --reload` for local development only, and never with `--host 0.0.0.0`.

The app serves no `/docs` or `/openapi.json` route. `docs/openapi-spec.yaml` holds the contract.

## Update the locks

```bash
pip-compile --generate-hashes --strip-extras --allow-unsafe --extra dev -o requirements-dev.lock pyproject.toml
pip-compile --generate-hashes --strip-extras --allow-unsafe -o requirements.lock pyproject.toml
```

Run both on Python 3.12, the version CI uses.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
