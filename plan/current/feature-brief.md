---
title: "Feature Brief - ASP.NET Core versions prototype"
summary: "An ASP.NET Core prototype that serves two major API versions side by side, with version controllers routed by namespace convention and one container-registered service."
status: "approved"
version: "0.5.0"
---
# Feature Brief - ASP.NET Core versions prototype

**Feature ID:** 0000005-dotnet-aspnet-versions

## Business Goal

Show a developer how one ASP.NET Core codebase serves two major API versions at the same time. Each version lives in its own folder and namespace with its own controller. API versioning reads the version from the namespace by convention, and the built-in container injects one shared service.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Version 1 users endpoint | As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field | must-have | 1 |
| Version 2 users endpoint | As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName` | must-have | 1 |
| Convention-based version namespaces | As a developer, I add a controller in namespace `Api.Versions.VN`, so that the app serves `/api/vN/` with no edit to any other file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Unit and API system tests pass in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| dotnet-aspnet-versions | microservice | new | Serve the users contract in v1 and v2 from one ASP.NET Core app |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| In-memory user seed (2 users) | dotnet-aspnet-versions | none |

### Integration Points

None.

## Stack

| Concern | Decision |
|---------|----------|
| Language | C# |
| Runtime | .NET 10 (LTS) |
| Framework | ASP.NET Core 10 with Asp.Versioning.Mvc 10 |
| Frontend | none |
| Database | none (in-memory) |
| ORM | none |
| Testing | xUnit v3 with `WebApplicationFactory`, and a system test against a live Kestrel server |
| IaC | none |
| Cloud | none |
| Compute | local process |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` mounted under `/api/vN/`.
- Version controllers routed by the namespace segment `VN` under `Api.Versions`.
- One `IUserService` registered in the built-in container and injected into each version controller.
- A CI job that runs `dotnet format --verify-no-changes`, the vulnerable package scan, and the tests with a coverage gate.

### Out of Scope
- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI or Swagger. The contract lives in the component docs.

### Deferred
- `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | p95 under 50 ms per request on the local host | 100 sequential requests in the system test |
| Test coverage | 90% line coverage or more for the `Api` project | `coverlet.msbuild` threshold in the test run |
| Security | No known vulnerable package | `dotnet list package --vulnerable --include-transitive` in P3 and CI |

## Constraints and Assumptions

### Constraints
- No version namespace references another version namespace.
- Each version has its own folder and namespace.

### Assumptions
- NuGet stays reachable from the build host and CI.

## Scenario Paths

**Happy path:**
> A client calls `/api/v1/users/1` and gets `{"id": 1, "name": "Ada Lovelace"}`. The same call on v2 returns `{"id": 1, "givenName": "Ada", "familyName": "Lovelace"}`.

**First-run path:**
> The server starts with two seeded users. No set-up step exists.

**Error / sad path:**
> An unknown id returns 404 with `{"error": {"code": "USER_NOT_FOUND", "message": ...}}` on both versions. A non-integer id returns 400. An unknown version returns 404.

**Cross-session continuity:**
> Not applicable. The service holds no state that changes.

## Acceptance Criteria

- [ ] `GET /api/v1/users/1` returns 200 with `id` and `name` only.
- [ ] `GET /api/v2/users/1` returns 200 with `id`, `givenName`, and `familyName` only.
- [ ] An unknown id returns 404 with error code `USER_NOT_FOUND` on both versions.
- [ ] A new controller in namespace `Api.Versions.VN` serves `/api/vN/` with no change to other files.
- [ ] Both versions use the same container-registered `IUserService`, and one `ConfigureTestServices` call replaces it for both.
