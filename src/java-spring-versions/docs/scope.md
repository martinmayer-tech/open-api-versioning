# Scope - java-spring-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Package-convention versioning of controllers with Spring Framework 7 API versioning.
- One `UserService` interface that Spring resolves to an in-memory seed.
- A CI job that runs the tests with a coverage gate and scans the dependencies for known vulnerabilities.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).
- `nosniff`, a 64-byte cap on the echoed id, a local `Host` filter, and a loopback-only start (ADR-0035).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning, an OpenAPI UI, and Spring Boot Actuator.
- A rule that rejects version aliases such as `v1.0` and `v01`.

## Deferred

- None.
