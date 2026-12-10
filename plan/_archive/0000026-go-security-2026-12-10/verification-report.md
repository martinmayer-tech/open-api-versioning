# Verification Report - 0000026-go-security

## What ran

- The agent copied the component at commit `8247362` to a scratch folder and built `cmd/server`.
- It started the binary with `ADDR=127.0.0.1:18600` and sent real HTTP requests with `curl`. It then stopped the server by process id.
- It ran the binary with `ADDR` set to `0.0.0.0:18601`, `:18601`, `192.168.1.10:18601`, `[::]:18601`, `localhost:18602`, and an empty value.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | 200, 400, 404 for an unknown id, 404 for `/api/v9/` and `/nothing`, and a `POST` 405 | verified | Each response carried `X-Content-Type-Options: nosniff` |
| REQ-001 AC-2 | `GET /api/v1/users/` with a 200-byte id, then `/api/v2/users/abc` | verified | The 400 quoted 64 bytes then `...`. The `abc` body stayed unchanged |
| REQ-002 AC-1 | `ADDR=localhost:18602` and an empty `ADDR` | verified | `localhost` served 200. The empty value logged `listening on 127.0.0.1:8080` |
| REQ-002 AC-2 | `ADDR` of `0.0.0.0`, `:port`, `192.168.1.10`, and `[::]` | verified | Exit 2 for each, with the address named on stderr |
| REQ-002 AC-3 | The built binary with `ADDR=0.0.0.0:18601` | verified | Exit 2 before any listen |
| REQ-003 AC-1 | Read the workflow | verified | `ubuntu-26.04`, `go-version: 1.27.0`, the `GOVERSION` check, `govulncheck`, and the `main` guard. The CI run on the PR confirms the job |
| REQ-003 AC-2 | Read each `uses:` line | verified | Both actions pin a full SHA with an exact release comment |

## Other observations

- The mux 404 body stays the plain text `404 page not found`, now with `nosniff`.

## NFR

- NFR-001: the system test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: statement coverage of `internal/` is 100.0%.
