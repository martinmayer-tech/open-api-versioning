# Changelog (0000010-python-fastapi-sunset, 10 Dec 2026)

**Feature:** FastAPI sunset headers
**Version:** 0.8.0
**PR:** [#10](https://github.com/martinmayer-tech/open-api-versioning/pull/10). The north-star skill sets the link in its post-merge commit

## What changed

- Every response under `/api/v1/` in the FastAPI prototype carries `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, errors included.
- `app.core.lifecycle.Retirement` holds a deprecation time and a sunset time and formats both headers.
- A version package may export `RETIREMENT`. `create_app()` reads it, and one middleware adds the headers to that version's responses.
- The OpenAPI spec marks v1 as deprecated and documents both headers. The component version is 0.2.0.
- ADR-0021 sets the header contract and the per-prototype split for backlog 0000008. ADR-0022 records the FastAPI approach.

## Why

The human asked the agent to resolve every open backlog item. Backlog 0000008 asks each prototype to signal a retiring version.

## Deviations

- `discover_versions()` now yields a third item, so `test_app_factory.py` changed. The P1 test impact scan missed it.
- The docs unit ran inline after the v1 unit, not beside it.

## Validation results

- 216 tests pass across seven components in a clean clone. FastAPI line coverage of `app/` is 100%.
- Live HTTP checks verified 6 of 6 acceptance criteria, including a temporary `v3` package with its own dates.
- Security review: no finding above low.

## Skipped phases

None.
