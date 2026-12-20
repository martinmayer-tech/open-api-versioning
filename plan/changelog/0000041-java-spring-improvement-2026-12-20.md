# Changelog (0000041-java-spring-improvement, 20 Dec 2026)

**Feature:** Spring Boot code improvement
**Version:** 0.29.0
**PR:** [#34](https://github.com/martinmayer-tech/open-api-versioning/pull/34). The north-star skill sets the link in its post-merge commit

## What changed

- `RetirementHeaderFilter` treats any version parse failure as no version, so an overflowing version gets the 404, not a 500.
- The filter reads the version as Spring routes it.
  - An encoded version or a `v2/../v1` path carries no v1 header.
  - An encoded or parameterised `/api` segment keeps the headers.
- `LocalOnlyFilter` answers a foreign `Host` with the JSON `HOST_NOT_ALLOWED` 400 and takes ports 1 to 65535 only.
- `UnknownVersionAdvice` holds the unknown-version 404, and `WebConfig` only installs the mapping.
- Start-up stops on a bad version package name, such as `versions.v01` or `Versions.v1`, with a message that names it.
- `IsolationTest` fails if one version package names another in its source or class signatures.
- `ApplicationTest` covers start-up and `main`. The workflow triggers on `main` only.

## Why

The code review sweep filed nine findings for Spring Boot, one of them medium. ADR-0038 requires each to end fixed or accepted. Discovery found an `OPTIONS *` gap and a dot-segment header gap.

## Deviations

- Tomcat answers `OPTIONS *` before any filter, so it skips the host rule. ADR-0044 accepts the empty 200 with only `Allow`.
- The Spring wiring figure rises from 140 to 146 lines and stays provisional until row 31 re-cites the ranges.
- The P3 security review found one medium and one low gap, and a P3 rework fixed both.

## Validation results

- All suites pass. A clean clone of HEAD passes Spring with 201 tests at 153 of 153 lines and 66 of 68 branches.
- 6 of 8 acceptance criteria verified on the built jar or by a run. One rests on a planted package. ADR-0044 accepts the `OPTIONS *` failure.
- Security review: 2 fixed, 6 accepted. None open above low. OSV reports no advisory.

## Skipped phases

None.
