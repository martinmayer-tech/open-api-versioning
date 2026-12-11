# Scope - dotnet-aspnet-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Namespace-convention versioning of controllers with `Asp.Versioning.Mvc`.
- One `IUserService` interface that the container resolves to an in-memory seed.
- A CI job that checks formatting, scans for vulnerable packages, and runs the tests with a coverage gate.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).
- `nosniff`, a 64-byte cap on the echoed id, a local `Host` filter, and a loopback-only start (ADR-0034).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.
- A rule that rejects version aliases such as `v1.0` and `V1`.

## Deferred

- None.
