# Verification Report - 0000024-python-fastapi-security

## What ran

- The agent copied the component at commit `3255861` to a scratch folder. It used a fresh Python 3.12 venv built from `requirements-dev.lock` with `--require-hashes`.
- It started the app with `PORT=18400 python -m app` and sent real HTTP requests with `curl`. It then stopped the server by process id.
- It ran `python -m app` with `HOST` set to `0.0.0.0`, `192.168.1.10`, and `::1`.
- It installed both locks into fresh venvs on Python 3.12 and 3.13 with `--require-hashes`, and ran `pip-audit` on the dev lock.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /docs`, `/redoc`, `/openapi.json` | verified | 404 for each, with the default body |
| REQ-001 AC-2 | `GET /api/v1/users/0`, `/api/v2/users/-1`, `/api/v1/users/2147483648`, `/api/v1/users/1` | verified | 422, 422, 422, then 200 with `{"id":1,"name":"Ada Lovelace"}`. `/api/v1/users/2147483647` returned 404 `USER_NOT_FOUND` |
| REQ-001 AC-3 | 200, 404, and 422 responses on both versions, an unknown version, and `/docs` | verified | Each response carried `x-content-type-options: nosniff`. v1 still carried `Deprecation` |
| REQ-002 AC-1 | `PORT=18400 python -m app`, then `GET /api/v1/users/1` on `127.0.0.1` | verified | 200 with the v1 body. The server log shows no reloader |
| REQ-002 AC-2 | `HOST=0.0.0.0 python -m app` and `HOST=192.168.1.10 python -m app` | verified | Exit 2 for each, with the address named on stderr. No socket opened |
| REQ-002 AC-3 | `HOST=::1 python -m app` | not-verifiable | The guard accepted `::1`, then uvicorn could not bind. The container has no IPv6 support (`Errno 97`). The unit tests cover the guard for each listed name |
| REQ-003 AC-1 | Read both locks, then install each with `--require-hashes` | verified | 14 runtime and 24 dev pins, each with hashes. The runtime lock names no test package |
| REQ-003 AC-2 | Read the workflow | verified | `ubuntu-24.04` on both jobs, a 3.12 check, a hashed install, an OSV-Scanner job, and `cancel-in-progress` off on `main`. The CI run on the PR confirms the jobs |
| REQ-003 AC-3 | Fresh venvs on 3.12 and 3.13, hashed install, `pytest` | verified | 87 passed on each. `pip-audit` found no known vulnerability |

## Other observations

- The 422 body still echoes the rejected input as JSON, as ADR-0030 accepts.
- A 422 under `/api/v1/` carries the retirement headers too.

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: line coverage is 98.10% (155 of 158 lines). Only `app/__main__.py` stays uncounted, because subprocess tests run it.
