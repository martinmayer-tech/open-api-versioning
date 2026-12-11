# Verification Report - 0000029-java-spring-security

## What ran

- The agent packaged the app at commit `ca69659`. The jar holds `tomcat-embed-core-11.0.30.jar`.
- It ran the jar on Java 25 with `--server.port=18800` and the default `server.address=127.0.0.1`. It sent real HTTP requests with `curl` and `nc`, then stopped the app by its process id.
- It ran the jar with `--server.address` set to `0.0.0.0`, `::`, `192.168.1.10`, `example.com`, and an empty value. It also ran it with `SERVER_ADDRESS=0.0.0.0`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | A 200, a 400, and a 404 for an unknown id, version, and path | verified | Each response carried `nosniff`, `/api/v1/nothing` included |
| REQ-001 AC-2 | `GET /api/v1/users/` with a 200-byte id, then `/api/v2/users/abc` | verified | The 400 quoted 64 bytes then `...`. The `abc` body stayed unchanged |
| REQ-001 AC-3 | `ErrorBody.invalidId` with 63 ASCII bytes and then `é` | verified | The unit test shows the message stops before the split character |
| REQ-002 AC-1 | `Host: localhost:18800`, `Host: [::1]:18800`, `Host: evil.example`, `Host: 127.0.0.1.evil.example`, and HTTP/1.0 with no `Host` | verified | 200, 200, then 400 with no body for the rest |
| REQ-002 AC-2 | The refused address forms and a loopback run | verified | `0.0.0.0`, `::`, `192.168.1.10`, the empty value, and `SERVER_ADDRESS=0.0.0.0` exited 2 and named the address. Spring refused `example.com` with exit 1, because it can't resolve the name. The loopback run served requests |
| REQ-002 AC-3 | `java -jar ... --server.address=0.0.0.0` | verified | Exit 2 before Tomcat bound, with the reason on stderr |
| REQ-003 AC-1 | Read the jar contents | verified | Tomcat 11.0.30. `BuildTest` passed in the full suite |
| REQ-003 AC-2 | Read the workflow | verified | `ubuntu-26.04` twice, the Java 25 check, the weekly cron, the scan, the `main` guard, and exact release comments. The CI run on the PR confirms the jobs |
| REQ-003 AC-3 | `ConventionTest` in the full suite | verified | 3 versioned handlers, the probe v3 included, each with its package version |

## Other observations

- A malformed URL such as `/api/v1/users/%ZZ` gets Tomcat's own HTML 400 with no `nosniff`. The page names no version and quotes no input. ADR-0035 accepts it.
- `/api/v1.0`, `/api/v01`, `/api/vX1`, and `/api/v1.0.0` each returned 200, as the docs now state.

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: the JaCoCo gate in `pom.xml` passed in the full suite.
