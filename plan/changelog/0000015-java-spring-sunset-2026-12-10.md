# Changelog (0000015-java-spring-sunset, 10 Dec 2026)

**Feature:** Java Spring Boot sunset headers
**Version:** 0.13.0
**PR:** [#15](https://github.com/martinmayer-tech/open-api-versioning/pull/15). The north-star skill sets the link in its post-merge commit

## What changed

- Every response under `/api/v1/` in the Spring Boot prototype carries `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, errors included.
- `apiversions.versions.Retirement` holds a deprecation time and a sunset time and formats both headers.
- A version package may hold a bean that implements `VersionRetirement`. `RetirementHeaderFilter` reads the bean's version from its package and adds the headers to that version's responses.
- The filter parses the version segment with the app's `ApiVersionStrategy`, so the `v1.0` and `v01` aliases carry the headers too. A 405 and an unmapped v1 path carry them as well.
- The OpenAPI spec marks v1 as deprecated and documents both headers on the 200, 404, and 400 responses. The component version is 0.7.0.
- The scope docs of the five components that shipped the headers earlier now list them as in scope, not deferred.
- ADR-0027 records the Spring Boot approach.

## Why

Backlog 0000008 asks each prototype to signal a retiring version. ADR-0021 splits the work into one row per prototype. Spring's own deprecation handler runs only on a matched handler, so it would miss 405 responses.

## Deviations

- `RetirementHeaderFilter` lives in package `apiversions`, beside `VersionedHandlerMapping`, not in `apiversions.versions`.
- `RetirementHeaderFilterTest` is a test file the plan did not name.
- The `pom.xml` version moves to 0.7.0 to match `component.yml`.
- Five other components' `component.yml` and `docs/scope.md` move the headers from deferred to in scope.

## Validation results

- 315 tests pass across seven components in a clean clone. Spring line coverage is 97.8% (87 of 89 lines).
- Live HTTP checks verified 6 of 6 acceptance criteria, including a temporary `v3` package with its own dates.
- Security review: no finding above low.

## Skipped phases

None.
