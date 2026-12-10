# Verification Report - 0000007-rust-axum-versions

## What ran

- The agent copied `src/rust-axum-versions` at commit `2994c21` into a scratch folder.
- It added a temporary `src/versions/v3.rs` to the scratch copy. The repo holds no `v3.rs`.
- It built the binary with `cargo build` and started it with `ADDR=127.0.0.1:18125`.
- It sent real HTTP requests with `curl`, then stopped the server and confirmed the port refused connections.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}` |
| REQ-001 AC-2 | `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND`, message `No user has id 999.` |
| REQ-001 AC-3 | `GET /api/v1/users/abc` | verified | 400, `error.code` `INVALID_ID`, message `The id "abc" is not an integer.` |
| REQ-002 AC-1 | `GET /api/v2/users/1` | verified | 200, body `{"id":1,"givenName":"Ada","familyName":"Lovelace"}` |
| REQ-002 AC-2 | `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3 | `GET /api/v2/users/abc` | verified | 400, `error.code` `INVALID_ID` |
| REQ-003 AC-1 | Add `v3.rs`, build, start, `GET /api/v3/users/1` | verified | 200, body `{"id":1,"version":3}`. No other file changed |
| REQ-003 AC-2 | `GET /api/v9/users/1` | verified | 404 with an empty body |
| REQ-003 AC-3 | `convention.rs` test `one_service_swap_replaces_every_version` | not-verifiable | The binary always passes `SeedUserService`. A fake service exists only inside a test, so the test is the only observation |

## Other observations

- `GET /api/v01/users/1` returned 404 with an empty body. axum matches the literal segment, so no alias exists.
- `POST /api/v1/users/1` returned 405 with an empty body.
- The binary logged one startup line with the bound address.

## NFR

- NFR-001: 100 sequential HTTP requests from a Python client measured p95 at 2.09 ms on the build host. `live_server.rs` asserts the same target, under 50 ms.
