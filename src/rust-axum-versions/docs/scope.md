# Scope - rust-axum-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- File-convention versioning through a build script that finds each `src/versions/vN.rs` file.
- One `UserService` trait object that `AppState` passes to every version handler.
- A CI workflow with two jobs. The test job checks format, runs the linter, and runs the tests with a coverage gate. The scan job checks the dependencies for known vulnerabilities.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
