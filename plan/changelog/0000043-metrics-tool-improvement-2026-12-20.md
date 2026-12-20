# Changelog (0000043-metrics-tool-improvement, 20 Dec 2026)

**Feature:** Version separation metrics tool improvement
**Version:** 0.31.0
**PR:** [#36](https://github.com/martinmayer-tech/open-api-versioning/pull/36). The north-star skill sets the link in its post-merge commit

## What changed

- `measure.mjs` checks each evidence entry and names the first bad field.
- A cited path must exist and resolve inside the real repo root. The walk skips symlinks, and a trailing slash measures the same.
- The CLI prints one error line and the usage for an unknown flag or `--check --write`. Block markers match with CRLF line endings.
- `--write` refuses a document that is a symlink.
- `evidence.json` cites the isolation and bad-name guard tests that rows 24 to 30 added. Wiring ranges cover wiring statements only.
- The metrics workflow fails unless the Node major equals 24. It triggers on `main` only.
- The comparison now places FastAPI and ASP.NET Core jointly first on a rank sum of 9. NestJS is third and Go last.
- Metrics tests rise from 59 to 157.

## Why

The code review sweep filed findings for the metrics tool in backlog entry 0000051. ADR-0038 requires each to end fixed or accepted. The evidence also lagged behind the guard tests that rows 24 to 30 added.

## Deviations

- The P3 security review found three medium symlink gaps and one low id gap. A P3 rework fixed them test-first.
- The full clean-clone run stopped on a full disk. The rerun covered the metrics suite, the only component this run changes.

## Validation results

- All eight suites pass at P2. A clean clone of HEAD passes the metrics suite with 157 tests.
- Coverage: 100% of lines and 98.46% of branches.
- 9 of 9 acceptance criteria verified by running the CLI.
- Security review: 4 fixed, 1 low accepted. None open above low.

## Skipped phases

None.
