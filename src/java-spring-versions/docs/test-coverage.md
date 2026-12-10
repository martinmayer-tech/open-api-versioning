# Test Coverage - java-spring-versions

**Line coverage of the app:** 96%, 51 of 53 lines (target 90% or more)

**Test count:** 38

## Test files

| Location | Level | Covers |
|----------|-------|--------|
| `src/test/java/apiversions/users/UsersCoreTest.java` | unit | The seed, the id parser with signs, decimals, spaces, 10 digits, and non-ASCII digits, and both error bodies |
| `src/test/java/apiversions/users/ContainerTest.java` | integration | The context holds one `UserService` bean, a `SeedUserService` |
| `src/test/java/apiversions/versions/V1Test.java` | API | The v1 shape, the 404 body, the 400 body, and the `v1.0` alias, through MockMvc |
| `src/test/java/apiversions/versions/V2Test.java` | API | The v2 shape, the 404 body, and the 400 body, through MockMvc |
| `src/test/java/apiversions/ConventionTest.java` | API | REQ-003: the `probe.versions.v3` probe mounts at `/api/v3`, each controller under `apiversions.versions` carries its package version, one bean swap changes both versions, and an unknown version returns 404 |
| `src/test/java/apiversions/system/LiveServerTest.java` | system | Both versions, the error bodies, and the unknown version over HTTP to a real Tomcat server, and the p95 latency check over 100 requests (p95 5.75 ms on the build host) |

## Target

90% line coverage or more for the app. `./mvnw verify` measures it with JaCoCo and fails the build below the threshold.
