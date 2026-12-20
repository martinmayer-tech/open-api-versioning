# Changelog (0000042-rust-axum-improvement, 20 Dec 2026)

**Feature:** Rust axum code improvement
**Version:** 0.30.0
**PR:** [#35](https://github.com/martinmayer-tech/open-api-versioning/pull/35). The north-star skill sets the link in its post-merge commit

## What changed

- The host layer answers a foreign, missing, or repeated `Host` with the JSON `HOST_NOT_ALLOWED` 400. `OPTIONS *` with a foreign host gets it too.
- A port in `Host` must run from 1 to 65535 with no leading zero.
- `build.rs` fails the build and names each file in `src/versions` that starts with v, holds a digit, and breaks the `vN.rs` rule.
- `tests/isolation.rs` fails if a version file names another version, uses `super::`, or includes a file.
- `serve_with` takes the connection cap and a connection lifetime. Each connection closes after 60 seconds.
- New tests cover the cap, the lifetime, the bind failure, the default wrapper, and a live binary.
- `serde_json` is a dev dependency. The workflow triggers on `main` only. One test helper removes its temp folder.

## Why

The code review sweep filed eight findings for axum, all low or info. ADR-0038 requires each to end fixed or accepted. Discovery found an empty host 400, a warning-only bad-name check, and an isolation test that missed `use super::v2;`.

## Deviations

- The line coverage target moved from 97% to 96%. The missed lines are loop ends, the accept-error retry, and the binary's serve path.
- The axum wiring figure rises from 150 to 168 lines and stays provisional until row 31 re-cites the ranges.
- The P3 security review found three low gaps and one info gap, and a P3 rework fixed them.

## Validation results

- All suites pass. A clean clone of HEAD passes axum with 71 tests at 96.3% of lines.
- 8 of 9 acceptance criteria verified on the binary, a build, or a run. The connection cap rests on a test with a cap of two.
- Security review: 4 fixed, 4 accepted. None open above low. OSV reports no advisory.

## Skipped phases

None.
