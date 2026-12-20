# Test Coverage - java-spring-versions

**Line coverage of the app:** 100%, 153 of 153 lines, with 66 of 68 branches (target 90% or more)

**Test count:** 201 test runs, counting each parameterised case

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `src/test/java/apiversions/users/UsersCoreTest.java` | unit | The seed, the id parser with signs, decimals, spaces, 10 digits, and non-ASCII digits, and both error bodies |
| `src/test/java/apiversions/users/ContainerTest.java` | integration | The context holds one `UserService` bean, a `SeedUserService` |
| `src/test/java/apiversions/versions/V1Test.java` | API | The v1 shape, the 404 body, the 400 body, and the `v1.0` alias, through MockMvc |
| `src/test/java/apiversions/versions/V2Test.java` | API | The v2 shape, the 404 body, and the 400 body, through MockMvc |
| `src/test/java/apiversions/versions/RetirementTest.java` | unit | The `Retirement` header formats, the two-digit day, the sunset-after-deprecation check, and the required times |
| `src/test/java/apiversions/versions/RetirementHeaderTest.java` | API | The v1 headers on 200, 404, 400, and 405, an unmapped v1 path, the `v1.0` and `v01` aliases, no header elsewhere, and the `probe.versions.v3` retirement |
| `src/test/java/apiversions/RetirementHeaderFilterTest.java` | integration | The filter refuses a declaration outside a version package and two declarations for one version. An unparsable version counts as none. Only `/api/v{segment}/` names a version, with `api` decoded and without parameters |
| `src/test/java/apiversions/IsolationTest.java` | unit | No version package names another in its source files or class signatures, and planted leaks fail |
| `src/test/java/apiversions/ApplicationTest.java` | system | The start success path, `main`, a rethrown start failure, and a planted `versions.v01` controller |
| `src/test/java/apiversions/ConventionTest.java` | API | REQ-003: the `probe.versions.v3` probe mounts at `/api/v3`, each handler that `versionOf` versions carries its package version, bad package names throw, one bean swap changes both versions, and an unknown version returns 404 |
| `src/test/java/apiversions/system/LiveServerTest.java` | system | Both versions, the error bodies, the unknown version, the v1 retirement headers, and overflowing, encoded, and dot-segment versions over HTTP to a real Tomcat server, and the p95 latency check over 100 requests (p95 5.75 ms on the build host) |
| `src/test/java/apiversions/HardeningTest.java` | system | `nosniff` on Tomcat for 200, 400, and 404, including error dispatch, and the 64-byte echo cap in whole characters |
| `src/test/java/apiversions/LocalHostTest.java` | system | Local, foreign, and missing `Host` values, the port range, the JSON 400, absolute-form targets, two `Host` headers, and `OPTIONS *` over raw TCP |
| `src/test/java/apiversions/LoopbackAddressTest.java` | unit | The `server.address` rule |
| `src/test/java/apiversions/system/StartCheckTest.java` | system | The app returns status 2 on `--server.address=0.0.0.0` |
| `src/test/java/apiversions/BuildTest.java` | unit | Tomcat 11.0.30 or later, and the pinned, scheduled workflow with exact action releases and `main`-only triggers |

## Target

90% line coverage or more for the app. `./mvnw verify` measures it with JaCoCo and fails the build below the threshold.
