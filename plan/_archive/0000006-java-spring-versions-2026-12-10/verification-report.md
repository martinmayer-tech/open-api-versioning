# Verification Report - 0000006-java-spring-versions

## What ran

- The agent exported `src/java-spring-versions` from commit `4816d6d` into a scratch folder.
- It added a temporary `apiversions/versions/v3/UsersController.java` to the scratch copy. The repo holds no `v3` package in `src/main`.
- It built the jar with `./mvnw package` and started it on `127.0.0.1:18097`.
- It sent real HTTP requests with `curl`, then stopped the server and confirmed the port refused connections.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | `GET /api/v1/users/1` | verified | 200, body `{"id":1,"name":"Ada Lovelace"}` |
| REQ-001 AC-2 | `GET /api/v1/users/999` | verified | 404, `error.code` `USER_NOT_FOUND`, message `No user has id 999.` |
| REQ-001 AC-3 | `GET /api/v1/users/abc` | verified | 400, `error.code` `INVALID_ID`. A 10-digit id also returned 400 |
| REQ-002 AC-1 | `GET /api/v2/users/1` | verified | 200, body `{"id":1,"givenName":"Ada","familyName":"Lovelace"}` |
| REQ-002 AC-2 | `GET /api/v2/users/999` | verified | 404, `error.code` `USER_NOT_FOUND` |
| REQ-002 AC-3 | `GET /api/v2/users/abc` | verified | 400, `error.code` `INVALID_ID` |
| REQ-003 AC-1 | Add the `v3` package, build, start, `GET /api/v3/users/2` | verified | 200, body `{"id":2,"fullName":"Turing, Alan"}`. No other file changed |
| REQ-003 AC-2 | `GET /api/v9/users/1` | verified | 404 with an empty body |
| REQ-003 AC-3 | `ConventionTest.oneBeanSwapChangesEveryVersion` | not-verifiable | The running app always creates `SeedUserService`. A fake service exists only inside a test, so the test is the only observation |

## Other observations

- `GET /api/v1.0/users/1` returned the v1 shape, as ADR-0015 records.
- `POST /api/v1/users/1` returned 405 with the Spring Boot error body.

## NFR

- NFR-001: `LiveServerTest.p95LatencyIsUnder50Milliseconds` measured p95 at 5.75 ms over 100 sequential requests on the build host. The target is under 50 ms.
