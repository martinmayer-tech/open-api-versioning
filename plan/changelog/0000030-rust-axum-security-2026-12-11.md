# Changelog (0000030-rust-axum-security, 11 Dec 2026)

**Feature:** axum security findings
**Version:** 0.21.0
**PR:** [#24](https://github.com/martinmayer-tech/open-api-versioning/pull/24). The north-star skill sets the link in its post-merge commit

## What changed

- `check_addr` parses `ADDR` as a loopback IP and port. The binary exits with status 2 on anything else.
- `serve()` adds a host layer. One local `Host` header gets through, and anything else gets a 400.
- `serve()` drives each connection through hyper's HTTP/1 builder with a 10-second header read timeout. A semaphore caps open connections at 256.
- `app()` sets `nosniff` on every response. The `INVALID_ID` message quotes at most 64 bytes of the id, in whole characters, then `...`.
- Discovery fails the build on a symlink or folder with a version name. `build.rs` warns on each misnamed version file.
- The workflow runs both jobs on `ubuntu-26.04`, runs every week, saves the cache on `main` only, and never cancels a run on `main`.
- ADR-0036 records the outcome of each finding. The component version is 0.9.0.

## Why

Backlog 0000023 held 9 open findings from the 0000007 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the last entry of the security backlog.

## Deviations

- The host layer sits in `serve()`, not `app()`. The in-process tests call `app()` with no `Host`, as no network client would. ADR-0036 records the choice.
- `hyper` and `hyper-util` became direct dependencies. `Cargo.lock` gains no crate.

## Validation results

- 492 tests pass across seven components in a clean clone. The `cargo llvm-cov` gate runs in CI.
- Live checks verified 9 of 9 acceptance criteria against the built binary.
- Security review: 9 findings fixed. No finding sits above low.

## Skipped phases

None.
