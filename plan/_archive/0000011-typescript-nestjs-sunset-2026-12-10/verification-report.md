# Verification Report - 0000011-typescript-nestjs-sunset

## What ran

- The agent built the component with `tsc -p tsconfig.build.json` from commit `f447ecb` in a scratch copy. It started `node dist-main/main.js` on `127.0.0.1:18160`.
- For REQ-002 AC-2, it added a temporary `src/versions/v3/version.module.ts` with `RETIREMENT` to the scratch copy. It built that copy and served it on port 18161. The repo holds no `v3` folder.
- It sent real HTTP requests with `curl`, then stopped both servers by process id. A last request to port 18160 got no connection.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}`, `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` |
| REQ-001 AC-2 | `GET /api/v1/users/999` and `/api/v1/users/abc` | verified | 404 and 400, both with the two headers |
| REQ-001 AC-3 | `GET /api/v2/users/1` and `/api/v9/users/1` | verified | 200 and 404, neither with a retirement header |
| REQ-002 AC-1 | `Retirement.headers()` | verified | The live v1 values match the RFC 9745 and RFC 8594 formats for the ADR-0021 dates |
| REQ-002 AC-2 | Add a `v3` module with `RETIREMENT`, build, start, `GET /api/v3/ping` | verified | 200, body `{"version":3}`, `Deprecation: @1893456000`, `Sunset: Wed, 01 Jan 2031 00:00:00 GMT`. No other file changed |
| REQ-002 AC-3 | `GET /api/v10/users/1` and `/api/v1x/users/1` | verified | 404 with no retirement header |

## Other observations

- `HEAD /api/v1/users/1` returned 200 and `POST /api/v1/users/1` returned 404. Both carried the two headers.
- Express matches routes without regard to case. `/API/V1/users/1` served v1 with both headers.
- `/api/v1/users/%31` served v1 with both headers. `/api/%761/users/1` returned 404, because Express does not decode the path before it routes.

## NFR

- NFR-001: `live-server.spec.ts` keeps its p95 assertion under 50 ms, and it passed in the full suite.
