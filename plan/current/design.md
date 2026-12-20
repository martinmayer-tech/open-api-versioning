# Design - 0000037-typescript-nestjs-improvement

## Feature
- Problem: the NestJS prototype lacks a Host allowlist, crashes on an empty version folder, accepts any `PORT`, and has seven smaller findings.
- Adoption mode: standard-iterative (signal: 25 archived runs beside eight components)
- Feature ID: 0000037-typescript-nestjs-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see a foreign or doubled `Host` get a JSON 400, so that no rebinding page reads the API.
  - US-002: As a maintainer, I see start-up fail and name a broken version folder, so that no version vanishes without a clear cause.
  - US-003: As a maintainer, I see a bad `PORT` stop start-up with a clear message, so that the app never binds a random port.
  - US-004: As a maintainer, I see one Node major, `main`-only CI, stricter compiler checks, and distinct controller names, so that the code stays clean.
- Acceptance criteria confirmed: 10
- Constraints: the users contract stays as it is, apart from the host 400. ADR-0004, ADR-0029, ADR-0031, ADR-0038, and ADR-0040 apply.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms in the live server test, as today
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]`, with one `Host` header only. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: line coverage of `src/` at 100%, branch coverage at 100%, with `tsc --noEmit` clean under the stricter flags.

## Engineering Layer
- Stack: TypeScript 7, Node 24, NestJS 12 on Express, Jest with supertest, npm lock with integrity hashes.
- Components: typescript-nestjs-versions, which serves the users API in v1 and v2.
- Data ownership: typescript-nestjs-versions owns its in-memory seed users.
- Deployment: local Node on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: the HTTP layer and the loader units run in parallel, then the toolchain unit, then docs.

## Component Paths
- src/typescript-nestjs-versions/
- .github/workflows/typescript-nestjs-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 10 findings of entry 0000045.
- Out: other components, contract changes beyond the host 400, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- An npm `overrides` entry can lift the dev-only minimatch without a breaking jest change - impact if wrong: the row accepts TS-09 in its ADR.

## Risks
- The strict loader rejects a helper folder under `src/versions` (likelihood low, impact low): the folder holds only version folders and two files.
- Stricter compiler flags flag existing code (likelihood medium, impact low): the toolchain unit fixes each one.

## Dependencies
- Upstream: row 24 merged.
- Downstream: row 31 refreshes the NestJS guard evidence.
- Approved dependencies: none added. An `overrides` entry may pin a patched minimatch.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - host-allowlist | ravintio-implement | Express middleware with tests |
| REQ-002 - loud-version-loading | ravintio-implement | Loader checks with tests |
| REQ-003 - checked-start-up | ravintio-implement | Address parsing with tests |
| REQ-004 - toolchain-and-hygiene | ravintio-implement | CI, engines, compiler flags, and names |

## Repo Instructions
None

## Version
- 0.26.0 (minor bump from 0.25.0)

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 08:09 PM UTC
