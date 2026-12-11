# Verification Report - 0000030-rust-axum-security

## What ran

- The agent built the binary at commit `b8a4b02` and ran it with `ADDR=127.0.0.1:18150`. It sent real HTTP requests with `curl` and `nc`, then stopped the binary by its process id.
- It ran the binary with `ADDR` set to `0.0.0.0:18150`, `[::]:18150`, `192.168.1.10:18150`, `example.com:18150`, `127.0.0.1`, and an empty value.
- It added a `v01.rs` file, then a symlink `v3.rs`, to `src/versions`, ran `cargo build` each time, and removed both.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | A 200, a 400, a 405, and a 404 for an unknown id, version, and path | verified | Each response carried `nosniff` |
| REQ-001 AC-2 | `GET /api/v1/users/` with a 200-byte id, then `/api/v2/users/abc` | verified | The 400 quoted 64 bytes then `...`. The `abc` body stayed unchanged |
| REQ-001 AC-3 | `ErrorBody::invalid_id` with 63 ASCII bytes and then `é` | verified | The test shows the message stops before the split character |
| REQ-002 AC-1 | Local, foreign, missing, and repeated `Host` values, and a foreign absolute-form target | verified | `localhost` and `[::1]` got 200. The rest got 400 with no body |
| REQ-002 AC-2 | The six refused `ADDR` forms and a loopback run | verified | Each refused form exited 2 and named the value. The loopback run served requests |
| REQ-002 AC-3 | Half a header block, then a silent connection, against the built binary | verified | The server closed each connection after 10 seconds |
| REQ-003 AC-1 | A symlink `v3.rs` in `src/versions` | verified | `cargo build` failed and named the file |
| REQ-003 AC-2 | A file `v01.rs` in `src/versions` | verified | `cargo build` printed a warning that named the file |
| REQ-003 AC-3 | Read the workflow | verified | `ubuntu-26.04` twice, the weekly cron, the scan, the `main` guard, the cache rule, and the `v4.4.0` comment. The CI run on the PR confirms the jobs |

## Other observations

- An idle keep-alive connection closed 10 seconds after its first response. That backs the accepted S-001 in the security report.

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: the `cargo llvm-cov` gate runs in CI on the PR.
