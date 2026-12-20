# Verification report (0000040-dotnet-aspnet-improvement)

## Set-up

- The agent ran the built `Api.dll` with `ASPNETCORE_URLS=http://127.0.0.1:5988` and stopped it by its PID afterwards.
- `curl` sent each request over real HTTP.
- The full test project ran with `dotnet test`: 163 passed, 0 failed, at 100% line and branch coverage.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Duplicate retirement | Test run | not-verifiable | A live server cannot load a planted duplicate. `StartupCheckTests` plants one through a test application part, and start-up throws with both type names |
| REQ-001 AC-2 Bad version namespace | Test run | not-verifiable | The same reason applies. `StartupCheckTests` plants a controller in `Api.Versions.V01`, and start-up throws with the namespace |
| REQ-002 AC-1 Foreign host | HTTP API | verified | `Host: evil.example` got 400, `application/json`, `nosniff`, and the `HOST_NOT_ALLOWED` body |
| REQ-002 AC-2 Loopback hosts | HTTP API | verified | `localhost`, `127.0.0.1`, and `[::1]`, each with a port, got 200 on `/api/v2/users/1` |
| REQ-002 AC-3 Read-only allowlist | Test run | verified | `HostRuleTests` casts the allowlist to `IList<string>`, and a write throws `NotSupportedException` |
| REQ-003 AC-1 Versions stay apart | Test run | verified | `IsolationTests.VersionsStayApart` found V1 and V2 types and source files, and reported no reference |
| REQ-003 AC-2 Planted reference fails | Test run | verified | The planted V2 type and source sample each produced the expected report |
| REQ-004 AC-1 Main only and one source | File inspection and test run | verified | The workflow lists `[ main ]` twice and no `master`. `nuget.config` holds `<clear />` and maps `*` to nuget.org. `WorkflowTests` passed |
| REQ-004 AC-2 Empty id pinned | HTTP API | verified | `GET /api/v1/users/` and `/api/v2/users/` got 404. `EmptyIdTests` pins both |
