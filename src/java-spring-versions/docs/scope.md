# Scope - java-spring-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Package-convention versioning of controllers with Spring Framework 7 API versioning.
- One `UserService` interface that Spring resolves to an in-memory seed.
- A CI job that runs the tests with a coverage gate and scans the dependencies for known vulnerabilities.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning, an OpenAPI UI, and Spring Boot Actuator.
- A rule that rejects version aliases such as `v1.0` and `v01`.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
