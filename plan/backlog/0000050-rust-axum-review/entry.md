---
title: "Backlog Entry: 0000050 - Rust axum review findings"
summary: "Verified engineering, coverage, and security findings for Rust axum, for pickup by roadmap row 30."
status: "open"
priority: "low"
theme: "code-improvement"
---
# Backlog Entry: 0000050 - Rust axum review findings

**Source feature:** 0000035-code-review-sweep

**Source phase:** P2

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-20

---

## Problem

The code review sweep found the issues below in `src/rust-axum-versions/`. Each row quotes its evidence.

### Summary
- Measured line coverage: 94.55% (243 of 257 lines, regions 91.35%, functions 100%) via `cargo llvm-cov --locked --show-missing-lines` (cargo-llvm-cov already installed). The build script module `build/discover.rs` sits outside the measurement. The tests reach it through `#[path]`, and `--show-missing-lines` does not report it.
- Tests: 48 passed / 0 failed, via `cargo test --locked` (11 test binaries plus doc-tests). `cargo clippy --locked --all-targets -- -D warnings`: clean. `cargo fmt --check`: clean.
- Dependency audit: The human has not installed cargo-audit, and the agent did not install it. CI runs OSV-Scanner on Cargo.lock (ADR-0020). No local CVE scan ran.
- Finding counts: high 0, medium 0, low 4, info 4.

### Findings
| ID | Severity | Category | Location (file:line) | Finding | Evidence | Suggested fix |
|----|----------|----------|----------------------|---------|----------|---------------|
| RS-01 | low | engineering | src/rust-axum-versions/Cargo.toml:15 | `serde_json` is a runtime dependency, but only test code uses it. axum's `Json` pulls serde_json in on its own. | `serde_json = "1.0.157"` under `[dependencies]`; `grep -rn serde_json src build build.rs` hits only `src/users/tests.rs:2,55,64` (inside `#[cfg(test)] mod tests`) | Move `serde_json` to `[dev-dependencies]`. Update docs/dependencies.md ("serde_json 1.0. They write the response and error bodies") and the README layout line for Cargo.toml. |
| RS-02 | low | engineering | src/rust-axum-versions/docs/test-coverage.md:3-5 | The coverage doc is stale against the measured run. | Doc: "95.4%, 144 of 151 lines" and "Test count: 34". Measured: 94.55%, 257 lines, 48 tests passed. | Refresh the figures from `cargo llvm-cov`. |
| RS-03 | low | coverage | src/rust-axum-versions/src/app.rs:172,187-192 | No test exercises the 256-connection cap (S-003, ADR-0036). A regression that drops the semaphore or releases the permit early would pass every test. | `let permits = Arc::new(Semaphore::new(MAX_CONNECTIONS));`; `grep MAX_CONNECTIONS tests/` finds no hit. `local_only.rs` tests only the header timeout. | Add a `serve_with` variant that takes the cap as a parameter, or a test with a small cap: open cap+1 idle connections and assert that the last one is not served until one closes. |
| RS-04 | low | coverage | src/rust-axum-versions/src/main.rs:10,16-17,19-20; src/app.rs:177,196-198,211 | Error paths with no test: the bind failure in `main` (exit 1), the `serve` error return, `serve`'s default-timeout wrapper, and the accept-error retry branch. main.rs line coverage is 59%. | llvm-cov "Uncovered Lines: app.rs: 177, 196-198, 211; main.rs: 10, 16-17, 19-20" | Add a binary test that binds the port first, then runs the exe with that `ADDR` and asserts exit 1 and "cannot bind". The accept-error branch can stay untested, as long as that choice is recorded. |
| RS-05 | info | security | src/rust-axum-versions/src/app.rs:140-142 | `is_local_host` accepts a port above 65535, such as `Host: localhost:99999`, because it checks only 1 to 5 digits. The host part stays strict, so DNS-rebinding protection holds. The cost is cosmetic. | `port.is_none_or(\|p\| (1..=5).contains(&p.len()) && p.bytes().all(\|b\| b.is_ascii_digit()))` | Optionally parse the port as `u16`. |
| RS-06 | info | engineering | src/rust-axum-versions/src/users/mod.rs:147-149 | Every `PathRejection` maps to "The id is not valid UTF-8." On the single-parameter routes, the only reachable rejection is a failed UTF-8 decode, so the message is correct today. A route with more parameters would make it misleading. | `let Ok(Path(raw_id)) = path else { return (StatusCode::BAD_REQUEST, Json(ErrorBody::unreadable_id())).into_response(); };` | Match `PathRejection::FailedToDeserializePathParams` explicitly, or add a comment that ties the message to the single-segment route. |
| RS-07 | info | engineering | tests/convention.rs:39-48; tests/discovery_safety.rs:8-14 | `scratch_dir` is duplicated in two test files, and neither removes its temp folder after the test. The folders stay in `$TMPDIR` after every run. | `std::env::temp_dir().join(format!("rust-axum-versions-{name}-{}", std::process::id()))`; `let _ = fs::remove_dir_all(&dir);` runs only before creation | Move the helper to `tests/common/mod.rs` and remove the folder at the end of the test, or use a drop guard. |
| RS-08 | info | security | .github/workflows/rust-axum-versions.yml:5,11,26 | The workflow triggers on `master` too, but `cancel-in-progress` exempts only `refs/heads/main`, so a push to `master` can be cancelled. ADR-0029 names only `main`. Whether this repo has a `master` branch is unverified. | `branches: [ main, master ]`; `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` | Drop `master` from the triggers, or exempt it as well. |

### Not findings
- All ADR-0036 items hold on the current code: `check_addr` refuses non-loopback addresses and host names, and `main` exits 2 (tested). The host layer rejects a missing, repeated, foreign, or absolute-form foreign Host (tested). The 64-byte echo cap cuts on a character boundary (tested). nosniff is on every response, including the host 400 (tested). Discovery fails on a symlink or folder, and misnamed version files produce warnings (tested).
- The hyper 1.13.1 `header_read_timeout` also covers idle keep-alive connections. The source sets `notify_read = true` after each message, so the timer re-arms (src/proto/h1/conn.rs:1168-1173). Its deadline is absolute and does not reset per byte, so the slowloris and idle-hold concerns no longer apply.
- The server takes the semaphore permit before `accept` and drops it when the connection task ends. A failed accept does not leak the permit.
- The retirement prefix is `/api/vN/` with a trailing slash, so `/api/v10/` does not inherit v1's headers (tested).
- `parse_user_id` caps input at 9 digits, so `u32` cannot overflow. The error message is JSON-escaped through serde.
- CI: `permissions: contents: read` and `persist-credentials: false`. Every action uses a 40-character SHA with a version comment. The workflow pins the toolchain to 1.100 and uses `--locked` on clippy and tests. It saves the cache on `main` only, runs weekly, and runs an OSV scan with a lockfile check. No untrusted `github.event` input appears in any `run:` step. ADR-0036 (S-011) accepts the moving `v1` comment on `dtolnay/rust-toolchain` and the OSV image tag.
- The repo commits Cargo.lock and gitignores `target/`. The review found no credentials in the component.
- README layout, run, and test instructions match the code, apart from the serde_json line in RS-01.

## Suggested Action

Roadmap row 30 (`0000042-rust-axum-improvement`) picks up this entry. Check each finding again on `main`. Fix it test-first, or accept it in the row ADR under ADR-0038.

## Why Deferred

ADR-0038 gives each component its own row. This row reviews and does not fix.
