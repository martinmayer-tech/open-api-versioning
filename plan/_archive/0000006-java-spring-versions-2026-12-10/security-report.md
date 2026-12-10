# Security Report - java-spring-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Wave:** not waved
**Version:** 0.6.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low for the stated local prototype use. Medium for production use.
**Components Reviewed:** java-spring-versions.
**Review Scope:** code review, dependency audit, CI workflow review, threat model.

Counts by severity: critical 0, high 0, medium 3, low 7, informational 8.

The app serves one read-only `GET` route per version over a hard-coded in-memory seed. It has no database, no file access, no outbound calls and no credentials. ADR-0004 accepts the lack of auth.

The review found no critical or high issue. Two medium findings concern reach from outside the loopback trust boundary. No code guards a public bind, and no host filter blocks DNS rebinding. The third medium finding concerns the embedded Tomcat, which trails the newest patch release by three versions.

The reviewer built the jar from a scratch copy of `HEAD` with `./mvnw -q -B -DskipTests package`. The app ran on Java 25.0.5.1 with `java -jar target/java-spring-versions-0.6.0.jar`. The probes used ports 18100 to 18103. The reviewer stopped every server, and `/proc/net/tcp` then showed each port closed. The reviewer checked every file:line cite below with `grep -n` against the scratch copy.

## Findings

All paths sit under `src/java-spring-versions/` unless they start with `.github/`, `docs/adr/` or `plan/`.

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | config | java-spring-versions | `src/main/resources/application.properties:3` sets `server.address=127.0.0.1`. `/proc/net/tcp` showed `0100007F:46B4`, which is 127.0.0.1:18100 only. A start with `--server.address=0.0.0.0` listened on `00000000:46B5`, which is every interface. `SERVER_ADDRESS=0.0.0.0` had the same effect on port 18102. Neither start logged a warning. The Tomcat start line names the port but not the address. No code checks the bind. With no auth (S-007), a public bind exposes every route. A start without the properties file failed with `API version specified, but no ApiVersionStrategy configured`. So a lost file cannot fall back silently to the open default. | Keep the README warning at `README.md:5`. Log a warning at start when `server.address` is not a loopback address. Publish no container or deploy recipe until ADR-0004 is superseded. | open |
| S-002 | medium | config | java-spring-versions | The app accepts any `Host` value. A request with `Host: evil.example` returned 200 and user 1. An HTTP/1.0 request with no `Host` also returned 200. Spring Boot and Tomcat apply no host allow-list by default. A web page that a developer opens can use DNS rebinding to reach `127.0.0.1:8080` as its own origin. It can then read every response. The data is synthetic, so the impact today is small. A future private route would inherit the gap. | Add a servlet filter that answers 400 when `Host` is not `localhost`, `127.0.0.1` or `[::1]` with the bound port. Add a live server test for a foreign `Host`. | open |
| S-003 | medium | dependency | java-spring-versions | Spring Boot 4.2.0 (`pom.xml:10`) manages `tomcat-embed-core` 11.0.27. Maven Central lists 11.0.29 and 11.0.30, published on 9 November and 3 December 2026. Tomcat parses every request, so its flaws face the network first. The review host cannot reach `tomcat.apache.org` or `api.osv.dev`. So the review could not check which fixes 11.0.29 and 11.0.30 hold. The CI scan (S-010) will flag a published advisory for 11.0.27. | Read the Tomcat 11 security page. If either release fixes a flaw, set `<tomcat.version>11.0.30</tomcat.version>` in `pom.xml` properties. Otherwise take the next Spring Boot patch. | open |
| S-004 | low | injection | java-spring-versions | `src/main/java/apiversions/users/ErrorBody.java:16` puts the raw id into the 400 message. `src/main/java/apiversions/users/UserResponder.java:15` returns it. Jackson escapes `"`, `\` and C0 control characters. It leaves `<`, `>`, `'`, DEL and U+2028 raw. A request for `%3Cimg%20src=x%20onerror=alert(1)%3E` returned that tag raw inside the JSON string. `1%0D%0AX-Injected:%201` returned `\r\n` escaped in the body and added no header. `1%0A` returned 400 with `"1\n"`. The type is `application/json`, so a current browser does not run the tag. The string cannot leave the JSON value. Tomcat caps the request header block at 8 KB. An 8100 character id came back in an 8174 byte body. A 9000 character id got Tomcat's 400 HTML page. 2600 `%01` sequences gave a 15674 byte body, about twice the request size. The app logs no id, so log injection does not apply. | Cap the echoed value at 64 characters or drop it from the message. Optionally enable `JsonWriteFeature.ESCAPE_NON_ASCII` or a custom escape for `<` and `>`. | open |
| S-005 | low | config | java-spring-versions | No response carries `X-Content-Type-Options: nosniff`. The app adds no header filter. Combined with S-004, an old browser could sniff a 400 body as HTML. No response carries a `Server` header, so the stack stays unnamed. Tomcat's own 400 page shows no version string. | Add `nosniff` through a small `OncePerRequestFilter` or a response header setting. | open |
| S-006 | low | config | java-spring-versions | `README.md:40` and `docs/adr/0015-spring-package-versioning.md:52` name `v1.0` and `v01` as the only aliases. Spring's parser drops any non-digit prefix after the literal `v`. `/api/v-1`, `/api/vX1`, `/api/vvvv1`, `/api/v~1`, `/api/v.1` and `/api/v1.0.0` all returned the v1 body. `/api/vabc2`, `/api/v-2.0` and `/api/v2.0.0` returned the v2 body. Path-based allow-lists, caches or logs that key on `/api/v1/` would miss these forms. | Record the full alias rule in ADR-0015, the README and risk R-002. Before production, set a custom `ApiVersionParser` that accepts `[0-9]+` only. | open |
| S-007 | low | auth | java-spring-versions | `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` have no auth and no rate limit (`src/main/java/apiversions/versions/v1/UsersController.java:23-24`, `src/main/java/apiversions/versions/v2/UsersController.java:23-24`). Anyone who reaches the port can enumerate ids. ADR-0004 accepts this for local use. The data is two synthetic records (`src/main/java/apiversions/users/SeedUserService.java:11-13`). | Keep the README warning. Add auth, a rate limit and connection limits before any shared deployment. Supersede ADR-0004 then. | accepted |
| S-008 | low | config | java-spring-versions | The app serves plain HTTP only. `application.properties` holds no `server.ssl.*` key. On loopback this is normal practice. Any shared deployment would send traffic in clear text. | Terminate TLS at a proxy or set `server.ssl.*` before any shared deployment. Add HSTS for that deployment only. | accepted for local use |
| S-009 | low | iac | java-spring-versions | `.github/workflows/java-spring-versions.yml:33` and `:58` pin `actions/checkout` to `11d5960a...`. `git ls-remote` shows that SHA is `v4.4.0` and the moving `v4` tag. The comment names the floating major. Line 38 pins `actions/setup-java` to `v6.3.0`, which matches. Line 84 pins `osv-scanner-action` to the `v2.7.1` commit. That commit runs `docker://ghcr.io/google/osv-scanner-action:v2.7.1` by tag, not digest. So the SHA pin does not freeze the scanner binary. Lines 26 and 51 use `ubuntu-latest`. Line 22 sets `cancel-in-progress: true`, so a second push to `main` can cancel the first scan. | Change the checkout comment to `v4.4.0`. Set `cancel-in-progress` to false for push events on `main`. Accept the image tag or run the scanner binary by checksum. | open |
| S-010 | low | dependency | java-spring-versions | The scan runs in CI only. The review host cannot reach `api.osv.dev`, so no local scan ran. A local run of `cyclonedx-maven-plugin` 2.9.3 wrote 39 versioned components, and Tomcat 11.0.27 was among them. The SBOM leaves out test scope, Maven plugins and the JDK by design. The guard at workflow lines 75-80 fails below 10 components. The scan result on this branch is only as current as the last CI run. | Treat a green `scan` job as the release gate. Record the scan date in the build assessment. Rerun the workflow on a schedule. | open |
| S-011 | informational | injection | java-spring-versions | `VersionedHandlerMapping.java:16` versions any controller in a package that ends `.versions.vN`. `ConventionTest.java:71` counts only packages that start with `apiversions.versions.`. A controller in `apiversions.users.versions.v7` would mount at `/api/v7` and escape the count at line 74. Component scan covers only the `apiversions` package, so a new route still needs a source change. | Count every handler whose `versionOf` result is present, not a package prefix. Review every new `vN` package like code. | open |
| S-012 | informational | data-exposure | java-spring-versions | `application.properties:1-3` sets no `server.error.include-*` key. So Spring Boot keeps stack trace, message and errors off. `/nope?trace=true&message=true&errors=true&exception=true` returned only timestamp, status, error and path. A direct `GET /error` and `/error?trace=true` returned 404 with an empty body. `Accept: text/html` on an unknown path returned the whitelabel page with status and timestamp only. No probe caused a 500. The JSON 404 body echoes the request path in its encoded form. Tomcat logged one stack trace for an oversize header, but only to the server log. | Keep the defaults. Never set `server.error.include-stacktrace` on a shared host. | mitigated |
| S-013 | informational | data-exposure | java-spring-versions | `pom.xml:28` adds only the web MVC starter. The jar holds no Actuator. `/actuator` and `/actuator/health` returned 404. The jar holds no `static`, `public` or `templates` folder. `/`, `/index.html`, `/static/x`, `/favicon.ico`, `/META-INF/MANIFEST.MF` and `/BOOT-INF/classes/application.properties` all returned 404. `/api/v1/users/../users/1` returned 404, and Spring logged a path traversal warning. Spring added `Content-Disposition: inline;filename=f.txt` to `.html` paths as download protection. | None. Add Actuator only with an explicit exposure list. | mitigated |
| S-014 | informational | config | java-spring-versions | `POST`, `PUT`, `DELETE`, `PATCH` and `PROPFIND` returned 405 with `Allow: GET`. `TRACE` returned Tomcat's 405. `HEAD` returned 200 with no body. `OPTIONS` returned 200 with `Allow: GET,HEAD,OPTIONS`. A preflight from `http://evil.example` returned 200 with no `Access-Control-Allow-Origin`. So the browser blocks the cross-origin read, apart from S-002. `Accept: application/xml` returned 406. | None. | mitigated |
| S-015 | informational | injection | java-spring-versions | `WebConfig.java:29-31` maps `InvalidApiVersionException` to 404 with an empty body. `v1-beta`, `v1a`, `v0`, `v1.5`, `v99999999999`, a 35 digit version, `v1.2.3.4`, `v1+build` and `v1.%3Cscript%3E` each returned 404 with no body. `V1` returned Spring Boot's JSON 404. `v1%00` hit Tomcat's 400 page. No crafted version caused a 500, a stack trace or a server log entry. `?api-version=2` and an `API-Version: 2` header did not override the path. | None. | mitigated |
| S-016 | informational | injection | java-spring-versions | `UserId.java:9` uses `[0-9]{1,9}`, and line 15 calls `matches()`. So the whole value must match, and a trailing newline fails. `UsersCoreTest.java:33` rejects `"1\n"`, full-width digits and a nine digit overflow. `%2F`, `%5C` and `%00` hit Tomcat's 400 page before Spring. `..` and `%2E%2E` returned the 400 `INVALID_ID` body. Spring strips matrix parameters, so `1;jsessionid=ABC` and `1;a=b` returned user 1. `0001` also returned user 1. Both are read-only aliases of a valid id. No `Set-Cookie` header appeared. | Accept the aliases. Set `removeSemicolonContent` to false only if a future route reads matrix parameters. | mitigated |
| S-017 | informational | auth | java-spring-versions | A grep of the component found no key, token, password or connection string. The only hits sit in `mvnw:28` and `mvnw:189-209`, which read optional `MVNW_USERNAME` and `MVNW_PASSWORD` from the environment. The workflow references no `secrets.` value. `.gitignore:1-2` lists `target/` and the wrapper jar only. It ignores no `.env` or local properties file. | Add `.env` and `application-local.properties` to `.gitignore` before any feature needs a secret. | mitigated |
| S-018 | informational | dependency | java-spring-versions | `.mvn/wrapper/maven-wrapper.properties:3-4` pins Maven 3.10.2 with a SHA-256. The reviewer downloaded the zip from Maven Central and got the same hash. `mvnw:246` and `mvnw.cmd:144-145` stop on a mismatch. The Spring Boot parent manages every other plugin version. `pom.xml:22` pins JaCoCo 0.8.16, the newest release. Workflow line 74 pins CycloneDX 2.9.3. Spring Boot 4.2.0 and Spring Framework 7.1.0 are the newest releases on Maven Central. The workflow sets `contents: read` (lines 17-18), `persist-credentials: false` (lines 35, 60) and uses `pull_request`, not `pull_request_target`. | Keep the pins. Bump the SHA with every Maven upgrade. | mitigated |

## Dependency Audit

The OSV scan runs in CI only, because the review host cannot reach `api.osv.dev`. The reviewer checked Maven Central metadata for currency. The table lists the runtime jars in `BOOT-INF/lib`.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| spring-boot (and starters) | 4.2.0 | not scanned locally | low | accept-risk. Newest release |
| spring-webmvc, spring-web, spring-core | 7.1.0 | not scanned locally | low | accept-risk. Newest release |
| tomcat-embed-core | 11.0.27 | not scanned locally | medium | upgrade to 11.0.30 after an advisory check (S-003) |
| tomcat-embed-el, tomcat-embed-websocket | 11.0.27 | not scanned locally | low | upgrade with tomcat-embed-core |
| jackson-databind (tools.jackson) | 3.1.8 | not scanned locally | low | accept-risk. Boot manages it. 3.3.0 exists |
| logback-classic, logback-core | 1.6.6 | not scanned locally | low | accept-risk |
| log4j-api, log4j-to-slf4j | 2.26.1 | not scanned locally | low | accept-risk. Log4j core is absent |
| snakeyaml | 2.7 | not scanned locally | low | accept-risk. Newest release. No YAML config exists |
| Maven (wrapper) | 3.10.2 | not scanned | low | accept-risk. SHA-256 verified |
| jacoco-maven-plugin (build only) | 0.8.16 | not scanned | low | accept-risk. Not shipped |
| cyclonedx-maven-plugin (CI only) | 2.9.3 | not scanned | low | accept-risk. Not shipped |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Public exposure of a dev server | Operator passes `--server.address=0.0.0.0` or sets `SERVER_ADDRESS` | java-spring-versions | low | high | Loopback default, README warning, start fails without the properties file | No warning or check at start (S-001) |
| Cross-origin read of the local API | DNS rebinding from a web page to `127.0.0.1:8080` | java-spring-versions | low | low | Synthetic data, no CORS headers | No host filter (S-002) |
| Known flaw in the HTTP parser | Crafted request against Tomcat 11.0.27 | java-spring-versions | low | medium | Loopback bind, CI OSV scan | Three patch releases behind (S-003) |
| Injection through the id | Crafted path value in `INVALID_ID` | java-spring-versions | low | low | JSON escaping, JSON content type, 8 KB header cap | Raw `<` and `>`, no length cap, no `nosniff` (S-004, S-005) |
| Version alias bypass | `/api/vX1` slips past a path rule that keys on `/api/v1/` | java-spring-versions | low | low | No such rule exists today | Lenient parser (S-006) |
| Id enumeration or request flood | Scripted `GET` calls to `/api/vN/users/{id}` | java-spring-versions | medium | low | Two synthetic records, loopback bind | No auth or rate limit (S-007) |
| Stack trace leak | Unhandled exception or error parameters | java-spring-versions | low | low | Boot defaults keep trace and message off | None today (S-012) |
| Stray controller adds a route | Write access adds a nested `versions.vN` package | java-spring-versions | low | medium | Handler count test, code review | Test filter on package prefix (S-011) |
| CI supply chain | Moved tag, new runner image or new scanner image | CI workflow | low | medium | SHA pins, read-only token, no persisted credentials | Floating comment, image tag (S-009) |

## Risk Register Cross-Reference

| Row | Verdict | Evidence |
|-----|---------|----------|
| R-001 handler mapping coupling | open, partly mitigated | `ConventionTest.java:69-82` checks path and version for each handler. Its package filter misses nested `versions.vN` packages (S-011). |
| R-002 version aliases | understated | The register names `v1.0` and `v01`. `/api/v-1`, `/api/vX1` and `/api/v1.0.0` also reach v1 (S-006). |
| R-003 unknown version answers 400 | mitigated | `WebConfig.java:29-31` maps it to 404. Every crafted version returned 404 with no 500 (S-015). |
| R-004 dependency advisory | open | CI runs the SBOM and OSV scan at workflow lines 72-87. No local scan ran. Tomcat trails three patch releases (S-003, S-010). |
| R-005 bind to every interface | mitigated by default | The live bind was 127.0.0.1 only. A flag or environment variable still opens every interface without a warning (S-001). |
| A-001 Maven Central reachable | open | The build, the wrapper and the SBOM step all need Maven Central. |

The register has no row for S-002, S-003 or S-006. `docs/risk.md:14` rates public exposure impact medium. This review rates it high, because S-007 leaves every route open.

## Recommendations

Ordered by priority (critical first):

1. Check the Tomcat 11 advisories and pin `tomcat.version` to 11.0.30 if they list a fix (S-003).
2. Add a host filter for the loopback names and a live server test for a foreign `Host` (S-002).
3. Warn at start on a non-loopback `server.address` and keep the README warning (S-001).
4. Cap the echoed id and add `nosniff` (S-004, S-005).
5. Record the full version alias rule in ADR-0015, the README and R-002 (S-006).
6. Add risk rows for S-002, S-003 and S-006, and widen the `ConventionTest` filter (S-011).
7. Fix the checkout pin comment and set `cancel-in-progress` to false on `main` (S-009).
8. Before any shared deployment, add auth, rate limits and TLS, then supersede ADR-0004 (S-007, S-008).
