# Verification Report - 0000015-java-spring-sunset

## What ran

- The agent copied the component at commit `491a306` to a scratch folder, built the jar with `./mvnw -DskipTests package`, and started it on `127.0.0.1:18290`.
- For REQ-002 AC-2, a second scratch copy held a temporary `apiversions/versions/v3/Probe.java` with a `PingController` and a `VersionRetirement` bean. It ran on port 18291. The repo holds no such file.
- It sent real HTTP requests with `curl`, then stopped both servers by process id.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}`, `Deprecation: @1796083200`, `Sunset: Wed, 30 Jun 2027 23:59:59 GMT` |
| REQ-001 AC-2 | `GET /api/v1/users/999` and `/api/v1/users/abc` | verified | 404 and 400, both with the two headers |
| REQ-001 AC-3 | `GET /api/v2/users/1` and `/api/v9/users/1` | verified | 200 and 404, neither with a retirement header |
| REQ-002 AC-1 | `Retirement` header values | verified | The live v1 values match the RFC 9745 and RFC 8594 formats for the ADR-0021 dates |
| REQ-002 AC-2 | Add a `v3` package with a `VersionRetirement` bean, build, start, `GET /api/v3/ping` | verified | 200, body `{"version":3}`, `Deprecation: @1893456000`, `Sunset: Wed, 01 Jan 2031 00:00:00 GMT`. No other file changed |
| REQ-002 AC-3 | `GET /api/v10/users/1` and `/api/v1x/users/1` | verified | 404 with no retirement header |

## Other observations

- `POST /api/v1/users/1` returned 405 with both headers. `HEAD` returned 200 with both headers.
- The aliases `/api/v1.0/` and `/api/v01/` served v1 with both headers.
- `/api/v1/nothing` returned 404 with both headers, through the servlet container's error dispatch.
- `/api/%761/users/1` returned 404 with both headers. The filter reads the decoded path, and Spring does not route the encoded `v`.
- `/api/V1/users/1` and `/api/x1/users/1` returned 404 with no header. Spring does not serve them as v1.

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
