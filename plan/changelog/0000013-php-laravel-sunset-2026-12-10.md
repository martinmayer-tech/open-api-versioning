# Changelog (0000013-php-laravel-sunset, 10 Dec 2026)

**Feature:** PHP Laravel sunset headers
**Version:** 0.11.0
**PR:** [#13](https://github.com/martinmayer-tech/open-api-versioning/pull/13). The north-star skill sets the link in its post-merge commit

## What changed

- Every response under `/api/v1/` in the Laravel prototype carries `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, errors included.
- `App\Versions\Retirement` holds a deprecation time and a sunset time and formats both headers.
- A version folder may hold `retirement.php`. `VersionServiceProvider` reads it, and the global middleware `AddRetirementHeaders` adds the headers to that version's responses.
- The OpenAPI spec marks v1 as deprecated and documents both headers on the 200, 404, and 400 responses. The component version is 0.5.0.
- ADR-0025 records the Laravel approach.

## Why

Backlog 0000008 asks each prototype to signal a retiring version. ADR-0021 splits the work into one row per prototype.

## Deviations

- The v1 and v2 header tests live in `tests/Feature/RetirementTest.php`, not in `V1Test.php` and `V2Test.php`.

## Validation results

- 262 tests pass across seven components in a clean clone. Laravel line coverage of `app/` is 100.00%.
- Live HTTP checks verified 6 of 6 acceptance criteria, including a temporary `V3` folder with its own dates.
- Security review: no finding above low.

## Skipped phases

None.
