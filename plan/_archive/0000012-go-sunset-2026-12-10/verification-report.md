# Verification Report - 0000012-go-sunset

## What ran

- The agent built `./cmd/server` from commit `527f830` and started it with `ADDR=127.0.0.1:18170`.
- For REQ-002 AC-2, it copied the module to a scratch folder and added a temporary `internal/versions/v3/v3.go`. That file calls `versions.Register` and `versions.Retire`. It ran `go generate ./...`, built the copy, and served it on port 18171. The repo holds no `v3` package.
- It sent real HTTP requests with `curl`, then stopped both servers by process id. A last request to port 18170 got no connection.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}`, `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` |
| REQ-001 AC-2 | `GET /api/v1/users/999` and `/api/v1/users/abc` | verified | 404 and 400, both with the two headers |
| REQ-001 AC-3 | `GET /api/v2/users/1` and `/api/v9/users/1` | verified | 200 and 404, neither with a retirement header |
| REQ-002 AC-1 | `Retirement.Headers()` | verified | The live v1 values match the RFC 9745 and RFC 8594 formats for the ADR-0021 dates |
| REQ-002 AC-2 | Add a `v3` package that calls `versions.Retire`, generate, build, start, `GET /api/v3/ping` | verified | 200, body `{"version":3}`, `Deprecation: @1893456000`, `Sunset: Wed, 01 Jan 2031 00:00:00 GMT`. No other file changed |
| REQ-002 AC-3 | `GET /api/v10/users/1` and `/api/v1x/users/1` | verified | 404 with no retirement header |

## Other observations

- `POST /api/v1/users/1` returned 405 with both headers.
- The `ServeMux` routes by case, so `/API/V1/users/1` returned 404 with no header.
- `/api/v1` returned a 307 redirect to `/api/v1/` with no header. The redirect is not a v1 response.
- `/api/v1/users/%31` served v1 with both headers. `/api/%761/users/1` returned 404 with both headers, because `http.StripPrefix` refuses the raw path.
- The agent did not probe `HEAD`, because `curl -X HEAD` waits for a body. `app_test.go` covers the wrapper for every method.

## NFR

- NFR-001: `TestLatencyP95` keeps its p95 assertion under 50 ms, and it passed in the full suite.
