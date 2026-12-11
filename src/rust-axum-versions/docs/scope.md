# Scope - rust-axum-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- File-convention versioning through a build script that finds each `src/versions/vN.rs` file.
- One `UserService` trait object that `AppState` passes to every version handler.
- A CI workflow with two jobs. The test job checks format, runs the linter, and runs the tests with a coverage gate. The scan job checks the dependencies for known vulnerabilities.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).
- `nosniff`, a 64-byte cap on the echoed id, a local `Host` filter, a loopback-only start, connection limits, and strict discovery (ADR-0036).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.

## Deferred

- None.
