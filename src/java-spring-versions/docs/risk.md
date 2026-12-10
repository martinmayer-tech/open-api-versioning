# Risk - java-spring-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| `VersionedHandlerMapping` overrides a protected Spring method and registers versions on `DefaultApiVersionStrategy`. A Spring minor release may change either | medium | medium | `ConventionTest` checks each controller's path and version. ADR-0015 records the coupling |
| Spring parses `v1.0` and `v01` as version 1, so a client sees more URLs than the contract lists | high | low | ADR-0015 records the aliases. A test pins `v1.0` to the v1 shape |
| Spring answers an unknown version with 400, and the contract needs 404 | high | medium | An exception handler maps `InvalidApiVersionException` to 404 with an empty body. A test checks `/api/v9` |
| A controller outside a `versions.vN` package gets no prefix and no version | low | low | `ConventionTest` checks that every controller under `apiversions.versions` carries its package version |
| A Maven dependency gains a known vulnerability | low | medium | OSV-Scanner runs in CI (ADR-0017) |
| Maven Central becomes unreachable from the build host or CI | low | high | None. A build and the tests need Maven Central |
| Spring Boot binds to every interface by default | medium | medium | `application.properties` sets `server.address=127.0.0.1` |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
