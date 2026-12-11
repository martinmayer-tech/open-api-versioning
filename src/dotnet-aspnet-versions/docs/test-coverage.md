# Test Coverage - dotnet-aspnet-versions

**Line coverage of the `Api` assembly:** 100% (target 90% or more)

**Test count:** 59

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `Api.Tests/Users/UsersCoreTests.cs` | unit | The seed, the id parser with signs, decimals, spaces, 10 digits, and non-ASCII digits, and both error bodies |
| `Api.Tests/Users/ContainerTests.cs` | integration | The container resolves one singleton `SeedUserService` for `IUserService` |
| `Api.Tests/Versions/V1Tests.cs` | API | The v1 shape, the 404 body, the 400 body, and the `v1.0` alias |
| `Api.Tests/Versions/V2Tests.cs` | API | The v2 shape, the 404 body, and the 400 body |
| `Api.Tests/Versions/RetirementTests.cs` | unit | The `Retirement` header formats and the sunset-after-deprecation check |
| `Api.Tests/Versions/RetirementHeaderTests.cs` | API | The v1 headers on 200, 404, 400, and 405, the `v1.0` and `V1` aliases, no header elsewhere, and the `Fixtures/V3` retirement |
| `Api.Tests/ConventionTests.cs` | API | REQ-003: the `Fixtures/V3` probe mounts at `/api/v3`, an unknown version returns 404, each controller carries one version, and one swap changes both versions |
| `Api.Tests/HardeningTests.cs` | system | `nosniff` and no `Server` header on Kestrel for 200, 400, and 404, and the 64-byte echo cap in whole characters |
| `Api.Tests/LoopbackUrlsTests.cs` | unit and API | The server address rule for `urls`, the port keys, and Kestrel endpoints. The host filter for local, foreign, and empty `Host` values |
| `Api.Tests/WorkflowTests.cs` | unit | The pinned runner, SDK band, and action SHAs in CI |
| `Api.Tests/System/StartCheckTests.cs` | system | The built app exits with status 2 on `--urls http://0.0.0.0:5055` |
| `Api.Tests/System/LiveServerTests.cs` | system | A live Kestrel server on `127.0.0.1:0` over real HTTP, including the p95 latency check over 100 requests (p95 1.28 ms on the build host) |

## Target

90% line coverage or more for the `Api` assembly. `dotnet test` measures it with `coverlet.MTP` and fails the run below the threshold.
