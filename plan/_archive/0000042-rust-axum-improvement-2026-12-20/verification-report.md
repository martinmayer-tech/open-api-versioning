# Verification report (0000042-rust-axum-improvement)

## Set-up

- The agent ran the release binary with `ADDR=127.0.0.1:18094` and stopped it by its PID afterwards.
- A Python socket script sent each request as a raw HTTP/1.1 request line.
- The agent planted version files in a scratch copy built from HEAD, never in the repo.
- The full repo suite passed in a clean clone of HEAD, axum with 69 tests at 96.2% of lines.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Foreign host | raw TCP | verified | `Host: evil.example` got 400, `application/json`, `nosniff`, and the 89-byte `HOST_NOT_ALLOWED` body. The three loopback names got 200 |
| REQ-001 AC-2 Port range | raw TCP | verified | `localhost:99999`, `localhost:0`, and `localhost:080` each got the JSON 400 |
| REQ-001 AC-3 OPTIONS star | raw TCP | verified | `OPTIONS *` with `Host: evil.example` got the JSON 400 |
| REQ-002 AC-1 Misnamed file | build | verified | A planted `v01.rs` made `cargo build` exit 101 with a message that names `v01.rs`. A planted `validate.rs` built cleanly |
| REQ-002 AC-2 Isolation | test run | verified | `tests/isolation.rs` passed 6 tests, including the planted `use super::v2;` text |
| REQ-003 AC-1 Connection cap | test run | not-verifiable | A live check would need 257 held connections. `tests/server.rs` fills a cap of two and sees the third wait |
| REQ-003 AC-2 Bind failure | CLI | verified | The binary on a held port printed `cannot bind` and exited 1 |
| REQ-004 AC-1 Main only | file inspection | verified | The workflow lists `[ main ]` for push and pull request. `tests/workflow.rs` passed |
| REQ-004 AC-2 Test-only serde_json | file inspection | verified | `Cargo.toml` lists `serde_json` under `[dev-dependencies]` only. `tests/manifest.rs` passed |

## Other observations

- `/api/v1/../v2/users/1` got the v1 404 with v1 headers, because axum routes it to the v1 router. `/api/v2/users/1` got 200 with no retirement header.
