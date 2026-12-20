# Risk - java-spring-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| `VersionedHandlerMapping` overrides a protected Spring method and registers versions on `DefaultApiVersionStrategy`. A Spring minor release may change either | medium | medium | `ConventionTest` checks each controller's path and version. ADR-0015 records the coupling |
| Spring drops any non-digit prefix after `v` and reads `1.0.0` as 1, so `/api/vX1` reaches v1. A path rule that keys on `/api/v1/` would miss these forms | high | low | ADR-0015 and ADR-0035 record the full rule. No such path rule exists. A test pins `v1.0` to the v1 shape |
| Spring answers an unknown version with 400, and the contract needs 404 | high | medium | An exception handler maps `InvalidApiVersionException` to 404 with an empty body. A test checks `/api/v9` |
| A controller outside a `versions.vN` package gets no prefix and no version | low | low | `ConventionTest` checks that every handler that `versionOf` versions carries its package version (ADR-0035). A package such as `versions.v01` stops start-up (ADR-0044) |
| A path form carries the wrong retirement headers | low | low | `RetirementHeaderFilter` reads the path that Spring routes on, and an unparsable version counts as none (ADR-0044) |
| One version package uses another | low | medium | `IsolationTest` checks source files and class signatures (ADR-0044) |
| A Maven dependency gains a known vulnerability | low | medium | OSV-Scanner runs in CI on each change and every week. CI never cancels a run on `main` (ADR-0017, ADR-0035) |
| The Tomcat that Spring Boot manages lags behind its newest patch | medium | medium | `pom.xml` sets `tomcat.version` to 11.0.30. A test fails on an older Tomcat (ADR-0035) |
| Maven Central becomes unreachable from the build host or CI | low | high | None. A build and the tests need Maven Central |
| Spring Boot binds to every interface by default | medium | medium | `application.properties` sets `server.address=127.0.0.1`. The app exits with status 2 on an address that is not loopback (ADR-0035) |
| Someone exposes the app to a public network | low | medium | The app starts only on loopback. `LocalOnlyFilter` refuses a foreign `Host` (ADR-0035) |
