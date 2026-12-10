# Changelog (0000024-python-fastapi-security, 10 Dec 2026)

**Feature:** FastAPI security findings
**Version:** 0.15.0
**PR:** [#18](https://github.com/martinmayer-tech/open-api-versioning/pull/18). The north-star skill sets the link in its post-merge commit

## What changed

- `create_app()` turns off `/docs`, `/redoc`, and `/openapi.json`. Tests read the schema in process.
- Both routers take an id from 1 to 2147483647 through the shared `UserId` type. Any other value gets the existing 422.
- Every response carries `X-Content-Type-Options: nosniff`, errors included.
- `python -m app` starts uvicorn on `HOST` and `PORT` without reload. It exits with status 2 on a non-loopback `HOST` or a bad `PORT`.
- `requirements.lock` holds the runtime packages. `requirements-dev.lock` adds the test packages. `pip-compile --generate-hashes` writes both.
- CI installs the dev lock with `--require-hashes` and drops the editable install. Both jobs run on `ubuntu-24.04`, and a step asserts Python 3.12.
- A new `scan` job runs OSV-Scanner on both locks. A concurrency group cancels superseded runs off `main` only.
- ADR-0030 records the outcome of each finding. The component version is 0.3.0.

## Why

Backlog 0000017 held 7 open findings from the 0000001 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the FastAPI entry.

## Deviations

- The architecture overview decisions list moved the seed ownership note into one lead line, to stay under the 400-word limit.
- The ship docs check found `api-index.md`, `component-registry.md`, and `dependency-graph.md` not updated. P4 updated them.
- `baselineCommand` in `product.yml` installs `requirements-dev.lock` with `--require-hashes`.

## Validation results

- 372 tests pass across seven components in a clean clone. FastAPI line coverage is 98.10% (155 of 158 lines).
- Live checks verified 8 of 9 acceptance criteria. The `::1` start is not verifiable on this host, which has no IPv6.
- Security review: all 7 findings fixed. ADR-0030 accepts the 422 echo and a direct `uvicorn` call. No finding sits above low.

## Skipped phases

None.
