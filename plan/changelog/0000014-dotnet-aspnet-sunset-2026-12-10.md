# Changelog (0000014-dotnet-aspnet-sunset, 10 Dec 2026)

**Feature:** ASP.NET Core sunset headers
**Version:** 0.12.0
**PR:** [#14](https://github.com/martinmayer-tech/open-api-versioning/pull/14). The north-star skill sets the link in its post-merge commit

## What changed

- Every response under `/api/v1/` in the ASP.NET Core prototype carries `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, errors included.
- `Api.Versions.Retirement` holds a deprecation time and a sunset time and formats both headers.
- A version namespace may hold a class that implements `IVersionRetirement`. `RetiringVersions` finds it, and the `RetirementHeaders` middleware adds the headers to that version's responses.
- The middleware reads the version segment with the app's `IApiVersionParser`, so aliases such as `v1.0` carry the headers too.
- The OpenAPI spec marks v1 as deprecated and documents both headers on the 200, 404, and 400 responses. The component version is 0.6.0.
- ADR-0026 records the ASP.NET Core approach.

## Why

Backlog 0000008 asks each prototype to signal a retiring version. ADR-0021 splits the work into one row per prototype.

## Deviations

- The api-index v1 rows read "Deprecated", and one strategy sentence names the headers. The page stays under its 300-word limit.

## Validation results

- 285 tests pass across seven components in a clean clone. ASP.NET line coverage is 100% (91 of 91 lines).
- Live HTTP checks verified 6 of 6 acceptance criteria, including a temporary `V3` namespace with its own dates.
- Security review: no finding above low.

## Skipped phases

None.
