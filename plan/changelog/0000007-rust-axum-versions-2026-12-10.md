# Changelog (0000007-rust-axum-versions, 10 Dec 2026)

**Feature:** Rust axum prototype
**Version:** 0.7.0
**PR:** [#8](https://github.com/martinmayer-tech/open-api-versioning/pull/8). The north-star skill sets the link in its post-merge commit

## What changed

- New component `src/rust-axum-versions/`: one axum 0.8 app on Rust 1.100 that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- `build.rs` finds each `src/versions/vN.rs` file and generates the version list. Each file holds a `Version` type that implements the `ApiVersion` trait. A new version needs only its own file.
- `app()` nests each version router under `/api/vN`. One `AppState` value carries the shared `UserService` to every handler.
- Unit, in-process router, convention, and live server tests. A coverage gate needs 90% line coverage.
- A GitHub Actions workflow runs `cargo fmt`, `cargo clippy`, and `cargo llvm-cov`. A second job scans `Cargo.lock` with OSV-Scanner.
- ADRs 0018, 0019, and 0020. Living docs now list seven components.

## Why

The north star asks for prototypes in several languages that run major API versions in parallel by injection and convention. This prototype brings the shared users contract to Rust and axum.

## Deviations

- The bind and serve logic moved from `main.rs` into the library, so the live test covers it and the coverage gate passes.
- P3 mapped a non-UTF-8 id to the JSON `INVALID_ID` body after the security review (S-006).
- P0 updated the host's Rust from 1.97.0 to 1.100.1.

## Validation results

- 202 tests pass across seven components in a clean clone. Rust line coverage is 93%, 97 of 104 lines.
- Live HTTP checks verified 8 of 9 acceptance criteria, including a temporary `v3.rs`. The service swap criterion has only a test observation.
- Security review: no critical or high finding. Three medium findings stay open for a local prototype.

## Skipped phases

None.
