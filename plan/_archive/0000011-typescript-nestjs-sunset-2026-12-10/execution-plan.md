# Execution Plan - NestJS sunset headers

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-typescript-nestjs-sunset
**Version:** 0.9.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-retirement-headers.md](requirements/req-001-v1-retirement-headers.md) | Every v1 response carries both retirement headers |
| [req-002-retirement-by-convention.md](requirements/req-002-retirement-by-convention.md) | A version declares `RETIREMENT`, and the app adds its headers |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage or more for `src/` | `npm run test:cov` |

## API Summary

The full contract is in `src/typescript-nestjs-versions/docs/openapi-spec.yaml`. No endpoint changes. v1 responses gain two headers.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape, with retirement headers | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/typescript-nestjs-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | typescript-nestjs-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| M[Retirement header step]
    M --> V1[v1 handler]
    L[Version loader] -->|reads RETIREMENT| P[v1 files]
    L -->|registers prefix and headers| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `configureApp` gains a middleware and an optional argument | `test/api/core.spec.ts`, `test/api/v1.spec.ts`, `test/api/v2.spec.ts`, `test/api/loading.spec.ts`, `test/system/live-server.spec.ts` call it with one argument and keep working | U2 |
| The loader module gains `loadRetirements` | `test/unit/load-version-modules.spec.ts` uses `loadVersionModules` only, which keeps its signature | U2 |
| v1 responses gain two headers | none found: no test asserts the absence of a header | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/typescript-nestjs-versions/src/versions/retirement.ts` | new | U1 |
| `src/typescript-nestjs-versions/test/unit/retirement.spec.ts` | new | U1 |
| `src/typescript-nestjs-versions/src/versions/load-version-modules.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/src/versions/v1/version.module.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/src/configure-app.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/test/api/retirement.spec.ts` | new | U2 |
| `src/typescript-nestjs-versions/test/api/v1.spec.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/test/api/v2.spec.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/test/system/live-server.spec.ts` | e845722 | U2 |

## Concurrency plan

Units: U1, U2, U3

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `src/versions/retirement.ts`, `test/unit/retirement.spec.ts` | 1 | U2 and U3 import the class | none |
| U2 | U1 | `src/versions/load-version-modules.ts`, `src/versions/v1/version.module.ts`, `src/configure-app.ts`, `test/api/retirement.spec.ts`, `test/api/v1.spec.ts`, `test/api/v2.spec.ts`, `test/system/live-server.spec.ts` | 2 | It needs U1 | none |
| U3 | U2 | `src/typescript-nestjs-versions/docs/`, `README.md`, `component.yml`, `package.json`, `docs/api-index.md`, `docs/architecture-overview.md`, `docs/component-registry.md`, `docs/dependency-graph.md` | 3 | Living docs describe the built code | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The npm registry stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
