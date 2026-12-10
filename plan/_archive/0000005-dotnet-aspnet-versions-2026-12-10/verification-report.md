# Verification Report - 0000005-dotnet-aspnet-versions

## What ran

- The agent exported `src/dotnet-aspnet-versions` from commit `4967ad7` into a scratch folder and built the `Api` project.
- It added a temporary `Api/Versions/V3/UsersController.cs` in namespace `Api.Versions.V3` to the scratch copy. The repo holds no `V3` in `Api`.
- It started the app on Kestrel at `127.0.0.1:18095` with `dotnet Api/bin/Debug/net10.0/Api.dll`.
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
| REQ-003 AC-1 | Add `Api/Versions/V3/UsersController.cs`, start the app, `GET /api/v3/users/2` | verified | 200, body `{"id":2,"fullName":"Turing, Alan"}`. No other file changed |
| REQ-003 AC-2 | `GET /api/v9/users/1` | verified | 404 with an empty body |
| REQ-003 AC-3 | `ConventionTests.OneServiceSwapChangesEveryVersion` | not-verifiable | The running app always registers `SeedUserService`. A fake service exists only inside a test, so the test is the only observation |

## Other observations

- `GET /api/v1.0/users/1` returned the v1 shape, as ADR-0012 records.
- `POST /api/v1/users/1` returned 405.
- The 400 message writes the quotes as `\"`, not `"`.

## NFR

- NFR-001: `LiveServerTests.P95LatencyIsUnder50Milliseconds` measured p95 at 1.28 ms over 100 sequential requests on the build host. The target is under 50 ms.
