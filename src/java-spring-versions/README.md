# java-spring-versions

A Spring Boot 4.2 prototype on Java 25 that serves two major API versions of one users contract side by side. Each version lives in its own package. A package convention gives each controller its path prefix and its version.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
src/main/java/apiversions/
  Application.java             entry point with fully qualified bean names
  RetirementHeaderFilter.java  adds the retirement headers to a retiring version
  VersionedHandlerMapping.java reads vN from the controller package
  WebConfig.java               installs the mapping and maps an unknown version to 404
  users/                       User, UserService, SeedUserService, UserId, UserResponder, ErrorBody
  versions/
    Retirement.java            deprecation and sunset times
    VersionRetirement.java     marks a version package as retiring
    v1/                        UsersController, UserV1, and V1Retirement for /api/v1
    v2/                        UsersController and UserV2 for /api/v2
src/main/resources/
  application.properties       path segment versioning and the 127.0.0.1 bind
src/test/java/
  apiversions/users/           id parser, seed, error bodies, container
  apiversions/versions/        per-version contract
  apiversions/system/          live server tests
  apiversions/ConventionTest.java  version per controller, one bean swap
  probe/versions/v3/           probe controller and V3Retirement for the probe tests
docs/                          component docs and openapi-spec.yaml
.mvn/wrapper/                  Maven 3.10.2 with a pinned SHA-256
mvnw, mvnw.cmd                 Maven Wrapper scripts
pom.xml                        Spring Boot parent, Java 25, and the JaCoCo gate
```

## How versioning works

`application.properties` sets `spring.mvc.apiversion.use.path-segment=1`. Spring Framework 7 then reads the version from the `/api/vN` segment. `WebConfig` replaces the default handler mapping with `VersionedHandlerMapping`. For each controller in package `apiversions.versions.vN`, the mapping prefixes `/api/v{version}` and sets version N. It also registers N as a supported version (ADR-0015).

Spring creates one `SeedUserService` bean for `UserService`. Each controller takes `UserService` by constructor injection. `ConventionTest` swaps it with a `@TestBean`.

`Application` uses fully qualified bean names, so each version package can hold a class named `UsersController`.

Spring parses `v1.0` and `v01` as version 1. The same rule holds for version 2. A capital `V1` returns 404 (ADR-0015).

## How version retirement works

To retire a version, add a `@Component` that implements `VersionRetirement` to its `apiversions.versions.vN` package. Its `retirement()` method returns the deprecation and sunset times. `RetirementHeaderFilter` is a servlet filter. It reads each bean's version from its package. The filter parses the version segment of each `/api/` path. For a retiring version, the filter sets `Deprecation` and `Sunset` before the dispatcher runs. Error responses keep both headers. The app keeps serving the version after the sunset. `V1Retirement` declares v1's dates (ADR-0021, ADR-0027).

## Install

Install JDK 25. If `JAVA_HOME` points at an older JDK, unset it or point it at JDK 25.

The Maven Wrapper downloads Maven 3.10.2 on first use. It checks the download against the SHA-256 in `.mvn/wrapper/maven-wrapper.properties`.

## Run

```bash
./mvnw spring-boot:run
```

Run the command from the component folder. The app binds `127.0.0.1:8080`, as `server.address` in `application.properties` sets. To read a user, call `http://127.0.0.1:8080/api/v1/users/1`.

## Test

```bash
./mvnw verify
```

The build runs the tests and then the JaCoCo check. The check fails the build below 90% line coverage.

## Add a version

1. Create the package `apiversions.versions.vN`.
2. Add a `@RestController` with `@RequestMapping("/users")` in that package.

No other file changes. `VersionedHandlerMapping` prefixes `/api/vN`, sets version N, and registers N as supported on the next start.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
