# Verification Report - 0000003-go-versions

## What ran

- The agent exported `src/go-versions` from commit `1c1b3aa` into a scratch folder.
- It built `./cmd/server` with `go build` and started the binary on `127.0.0.1:18081`.
- It sent real HTTP requests with `curl`, then stopped the process and confirmed the port closed.
- For REQ-003 AC-1, the scratch copy gained a temporary `internal/versions/v3` package before the build. The repo holds no `v3`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}` |
| REQ-001 AC-2 | `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND`, message `No user has id 999.` |
| REQ-001 AC-3 | `GET /api/v1/users/abc` | verified | 400, `error.code` `INVALID_ID` |
| REQ-002 AC-1 | `GET /api/v2/users/1` | verified | 200, body `{"id":1,"givenName":"Ada","familyName":"Lovelace"}` |
| REQ-002 AC-2 | `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3 | `GET /api/v2/users/abc` | verified | 400, `error.code` `INVALID_ID` |
| REQ-003 AC-1 | Add `internal/versions/v3`, run the stale test, run `go generate`, build, `GET /api/v3/users/2` | verified | The stale test failed before `go generate`. `go generate` added one import line to `all_gen.go`. The binary returned 200 with the `v3` shape. No other file changed. |
| REQ-003 AC-2 | `GET /api/v9/users/1` | verified | 404 from `net/http` |
| REQ-003 AC-3 | `go test -run TestOneFakeServiceServesEveryVersion ./internal/app/` | not-verifiable | The running binary always uses `users.SeedStore`. A fake service exists only inside a test, so the API test is the only observation. |

## NFR

- NFR-001: `TestLatencyP95` measured p95 at 120 µs over 100 sequential requests on the build host. The target is under 50 ms.
