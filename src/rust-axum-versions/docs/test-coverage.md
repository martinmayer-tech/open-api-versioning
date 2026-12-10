# Test Coverage - rust-axum-versions

**Line coverage of the app:** 93%, 97 of 104 lines (target 90% or more)

**Test count:** 24

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `src/users/tests.rs` | unit | The seed, the id parser, and both error bodies. The parser tests reject signs, decimals, spaces, 10 digits, and non-ASCII digits |
| `tests/v1.rs` | API | The v1 shape for both seed users, the 404 body, and the 400 body, through the router in process |
| `tests/v2.rs` | API | The v2 shape, the 404 body, and the 400 body, through the router in process |
| `tests/convention.rs` | API | REQ-003: the discovery rule against good and bad file names, a v3 router mounts at `/api/v3`, no version file references another, unknown versions and aliases return 404, and one service swap changes both versions |
| `tests/live_server.rs` | system | Both versions, the error bodies, and the unknown version over real HTTP on a loopback port. Also the p95 latency check over 100 requests, the default bind address, and the `ADDR` override |

## Target

90% line coverage or more for the app. `cargo llvm-cov --fail-under-lines 90` measures it and fails below the threshold. CI runs the same command (ADR-0020).
