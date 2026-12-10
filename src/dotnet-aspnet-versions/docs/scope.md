# Scope - dotnet-aspnet-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Namespace-convention versioning of controllers with `Asp.Versioning.Mvc`.
- One `IUserService` interface that the container resolves to an in-memory seed.
- A CI job that checks formatting, scans for vulnerable packages, and runs the tests with a coverage gate.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning, an OpenAPI UI, and Swagger.
- A rule that rejects version aliases such as `v1.0` and `V1`.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
