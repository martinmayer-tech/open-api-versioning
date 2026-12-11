# Test Coverage - rust-axum-versions

**Line coverage of the app:** 95.4%, 144 of 151 lines (target 90% or more)

**Test count:** 34

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `src/users/tests.rs` | unit | The seed, the id parser, and both error bodies. The parser tests reject signs, decimals, spaces, 10 digits, and non-ASCII digits |
| `tests/v1.rs` | API | The v1 shape for both seed users, the 404 body, and the 400 body, through the router in process |
| `tests/v2.rs` | API | The v2 shape, the 404 body, and the 400 body, through the router in process |
| `tests/retirement.rs` | unit | The `Retirement` header formats, the two-digit day, and the sunset-after-deprecation check |
| `tests/retirement_headers.rs` | API | The v1 headers on 200, 404, 400, and 405 and on an unmapped v1 path, no header on v2, unknown versions, or near misses such as `/api/v10/`, a test v3 with its own dates, and v1 as the only retiring version |
| `tests/convention.rs` | API | REQ-003: the discovery rule against good and bad file names, a v3 router mounts at `/api/v3`, the generated `retirements()` lists v3, no version file references another, unknown versions and aliases return 404, and one service swap changes both versions |
| `tests/live_server.rs` | system | Both versions, the error bodies, the unknown version, and the v1 retirement headers over real HTTP on a loopback port. Also the p95 latency check over 100 requests, the default bind address, and the `ADDR` override |
| `tests/hardening.rs` | API | `nosniff` on 200, 400, 404, and 405, and the 64-byte echo cap in whole characters |
| `tests/local_only.rs` | system | Local, foreign, missing, and repeated `Host` values and an absolute-form target over TCP. The `ADDR` rule, the binary's exit status 2, and the close of slow and silent connections |
| `tests/discovery_safety.rs` | unit | Discovery fails on a symlink or folder, and lists misnamed version files |
| `tests/workflow.rs` | unit | The pinned runner, the weekly schedule, the cache rule, and full action SHAs in CI |

## Target

90% line coverage or more for the app. `cargo llvm-cov --fail-under-lines 90` measures it and fails below the threshold. CI runs the same command (ADR-0020).
