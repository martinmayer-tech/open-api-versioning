# Verification report (0000041-java-spring-improvement)

## Set-up

- The agent ran the packaged jar with `--server.address=127.0.0.1 --server.port=18091` and stopped it by its PID afterwards.
- `curl` and `nc` sent each request over real HTTP or a raw TCP socket.
- The full Spring Boot suite ran with `./mvnw clean verify`: 179 passed, 0 failed, at 149 of 149 lines. After the security review fixes, 201 passed at 153 of 153 lines.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Overflowing version | HTTP API | verified | `/api/v99999999999999999999/users/1` got 404 with `Content-Length: 0` and no retirement header |
| REQ-001 AC-2 Encoded and dot-segment paths | HTTP API, raw TCP | verified | `/api/v%31/users/1` and `/api/v2/../v1/users/1` got 404 with no v1 header. `/api/v1.0/users/1` got 200 with `Deprecation`. After the F1 fix, `/%61pi/v1/users/1` and `/api;x/v1/users/1` got 200 with both v1 headers |
| REQ-002 AC-1 Foreign host | HTTP API | verified | `Host: evil.example` got 400, `application/json`, `nosniff`, and the `HOST_NOT_ALLOWED` body. The three loopback names got 200 |
| REQ-002 AC-2 Port range | HTTP API | verified | `Host: localhost:99999` got 400 |
| REQ-002 AC-3 OPTIONS star | raw TCP | failed, accepted | `OPTIONS *` with `Host: evil.example` got 200 with only an `Allow` header and `Content-Length: 0`. Tomcat answers it before any filter, and ADR-0044 accepts it |
| REQ-003 AC-1 Versions stay apart | Test run | verified | `IsolationTest` found v1 and v2, reported no leak, and reported each planted leak |
| REQ-003 AC-2 Bad package name | Test run | not-verifiable | A live jar cannot load a planted controller. `ApplicationTest` starts the app with `badname.versions.v01` and start-up fails with the package name |
| REQ-004 AC-1 Main only | File inspection | verified | The workflow lists `[ main ]` for push and pull request, and no `master`. `BuildTest` passed |
