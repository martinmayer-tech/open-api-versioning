# Scope - go-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Self-registration of version packages in `init()`.
- A generated import list that links each `vN` package.
- One shared `users.Service` interface, with an in-memory seed.
- A CI job that runs the component tests on a pinned Go release, then `govulncheck`.
- `Deprecation` and `Sunset` headers on every v1 response (ADR-0021).
- `nosniff`, a capped id echo, and a loopback-only listen address (ADR-0032).

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.

## Deferred

- None.
