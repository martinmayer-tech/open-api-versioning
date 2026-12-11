# Verification Report - 0000028-dotnet-aspnet-security

## What ran

- The agent built the app at commit `dfd69a6` and ran `Api.dll` with `--urls http://127.0.0.1:18700`. It sent real HTTP requests with `curl`, then stopped the app by process name.
- It ran the app with `--urls` set to `http://0.0.0.0:18701`, `http://*:18701`, and `http://192.168.1.10:18701`. It also ran it with `HTTP_PORTS=18702`, with `ASPNETCORE_URLS=http://0.0.0.0:18703`, and with no address.
- It ran `dotnet list package --vulnerable --include-transitive`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | A 200, a 400, a 404 for an unknown id, and a 404 for `/api/v9/users/1` | verified | Each response carried `nosniff` and no `Server` header |
| REQ-001 AC-2 | `GET /api/v1/users/` with a 200-byte id, then `/api/v2/users/abc` | verified | The 400 quoted 64 bytes then `...`. The `abc` body stayed unchanged |
| REQ-001 AC-3 | `ErrorBody.InvalidId` with 63 ASCII bytes and then `é` characters | verified | The unit test shows the message stops before the split character |
| REQ-002 AC-1 | `Host: localhost:5000`, `Host: evil.example`, and an HTTP/1.0 request with no `Host` | verified | 200, then 400 with `nosniff`, then 400 |
| REQ-002 AC-2 | The five refused address forms and a loopback run | verified | Each refused form exited 2 and named the address. The run with no address listened on `http://localhost:5000` |
| REQ-002 AC-3 | `dotnet Api.dll --urls http://0.0.0.0:18701` | verified | Exit 2 before any listen |
| REQ-003 AC-1 | Read the workflow | verified | `ubuntu-26.04`, `dotnet-version: 10.0.4xx`, the band check, the runtime list, the scan, and the `main` guard. The CI run on the PR confirms the job |
| REQ-003 AC-2 | Read each `uses:` line | verified | Both actions pin a full SHA with an exact release comment |

## NFR

- NFR-001: the live server test keeps its p95 assertion under 50 ms, and it passed in the full suite.
- NFR-002: the coverage gate in `Api.Tests.csproj` passed in the full suite.
