# Design - 0000002-typescript-nestjs-versions

## Feature
- Problem: A developer needs a working NestJS example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: archive 0000001 present)
- Feature ID: 0000002-typescript-nestjs-versions
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a folder named `vN` under `src/versions/`, so that the app serves `/api/vN/` with no edit to any other file
- Acceptance criteria confirmed: 5
- Constraints: no version module imports another. Each version has its own folder.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (Nest logger)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / TypeScript on Node 22 with NestJS and Express / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `typescript-nestjs-versions`: serves the users contract in v1 and v2 from one NestJS app
- Data ownership: `typescript-nestjs-versions` owns its in-memory user seed
- Deployment: one local Node process
- API versioning: global prefix `api` plus NestJS URI versioning (`/api/vN`). `src/versions/load-version-modules.ts` reads `src/versions/v*/` folders and imports each folder's `version.module`. `AppModule.register()` adds them. Each version controller declares `@Controller({ path: 'users', version: 'N' })` and receives `UserService` from `UsersCoreModule`.

## Component Paths
- src/typescript-nestjs-versions/
- docs/
- plan/
- .github/workflows/
- product.yml

## Scope
- In: v1 and v2 users endpoints, folder-convention module loading, one injected service, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- The npm registry stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- TypeScript 7 may drop legacy decorators that NestJS needs. Likelihood medium, impact medium. Fallback: the latest TypeScript release that supports them, recorded in an ADR.
- The inherited `pack-tests` failure (backlog 0000009) needs human approval at merge. Likelihood high, impact medium.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: @nestjs/core, @nestjs/common, @nestjs/platform-express, reflect-metadata, rxjs (runtime). @nestjs/testing, typescript, jest, @swc/core, @swc/jest, supertest, @types/jest, @types/supertest, @types/node (dev).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-003 - version-module-loading | ravintio-implement | TDD loop for the loader, the core module, and the error filter |

## Repo Instructions: None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 04:35 AM UTC
