# Execution Plan - TypeScript NestJS versions prototype

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Version:** 0.2.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-v1-users-endpoint.md](requirements/req-001-v1-users-endpoint.md) | v1 users endpoint returns `id` and `name` |
| [req-002-v2-users-endpoint.md](requirements/req-002-v2-users-endpoint.md) | v2 users endpoint returns `id`, `givenName`, and `familyName` |
| [req-003-version-module-loading.md](requirements/req-003-version-module-loading.md) | Version modules load by folder convention and share one injected service |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | 100 sequential requests in the system test |
| NFR-002 | Quality | Line coverage of `src/` | 90% or more | `jest --coverage` |
| NFR-003 | Security | High or critical advisories in runtime dependencies | 0 | `npm audit --omit=dev --audit-level=high` in P3 |

## API Summary

The full contract is in `openapi-spec.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-002 |

## Data Model Summary

The full schema is in `src/typescript-nestjs-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | typescript-nestjs-versions | id, givenName, familyName | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] -->|GET /api/v1| V1[versions/v1 controller]
    C -->|GET /api/v2| V2[versions/v2 controller]
    V1 -->|injects| S[UserService]
    V2 -->|injects| S
    S --> R[InMemoryUserRepository]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `jest.config.js` sets `testMatch` for `test/**/*.spec.ts` | U1 |
| Workflow job edit | none found | U4 |
| Public interface change | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/typescript-nestjs-versions/package.json` | new | U1 |
| `src/typescript-nestjs-versions/src/main.ts` | new | U1 |
| `src/typescript-nestjs-versions/src/app.module.ts` | new | U1 |
| `src/typescript-nestjs-versions/src/users/` | new | U1 |
| `src/typescript-nestjs-versions/src/versions/load-version-modules.ts` | new | U1 |
| `src/typescript-nestjs-versions/src/versions/v1/` | new | U2 |
| `src/typescript-nestjs-versions/src/versions/v2/` | new | U3 |
| `.github/workflows/typescript-nestjs-versions.yml` | new | U4 |
| `product.yml` | 4b61509 | U1 |
| `docs/component-registry.md` | 4b61509 | U5 |

## Concurrency plan

Units: U1 core module, loader, error filter, and bootstrap. U2 v1 module. U3 v2 module. U4 CI job. U5 living docs. U6 loading and system tests.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `package.json`, `package-lock.json`, `tsconfig.json`, `jest.config.js`, `src/main.ts`, `src/app.module.ts`, `src/users/`, `src/versions/load-version-modules.ts`, `test/unit/`, `product.yml` | 1 | Every later unit imports the core module and the loader | lock:package-lock.json |
| U2 | U1 | `src/versions/v1/`, `test/api/v1.spec.ts` | 2 | none | none |
| U3 | U1 | `src/versions/v2/`, `test/api/v2.spec.ts` | 2 | none | none |
| U4 | U1 | `.github/workflows/typescript-nestjs-versions.yml` | 2 | none | none |
| U6 | U2, U3 | `test/api/loading.spec.ts`, `test/system/` | 3 | none | port:ephemeral |
| U5 | U2, U3 | `src/typescript-nestjs-versions/README.md`, `src/typescript-nestjs-versions/docs/`, `docs/` | 3 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The npm registry stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
