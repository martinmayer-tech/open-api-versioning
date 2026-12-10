# Scope - go-versions

## In scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Self-registration of version packages in `init()`.
- A generated import list that links each `vN` package.
- One shared `users.Service` interface, with an in-memory seed.
- A CI job that runs the component tests.

## Out of scope

- Authentication and rate limiting.
- Write endpoints, persistence, and pagination.
- Header or media-type versioning and an OpenAPI UI.

## Deferred

- `Deprecation` and `Sunset` headers. See the backlog entry `plan/backlog/0000008-version-sunset-headers/entry.md`.
