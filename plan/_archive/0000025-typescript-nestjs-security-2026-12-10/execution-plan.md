# Execution Plan - NestJS security findings

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000025-typescript-nestjs-security
**Version:** 0.16.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-reduced-surface.md](requirements/req-001-reduced-surface.md) | `nosniff`, no `X-Powered-By`, and id bounds |
| [req-002-scriptless-pinned-build.md](requirements/req-002-scriptless-pinned-build.md) | `.npmrc` and a hardened workflow |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Read latency on the local host | p95 under 50 ms | The existing live server test |
| NFR-002 | Quality | Test coverage | 90% line coverage | Jest coverage |

## API Summary

The full contract is in `src/typescript-nestjs-versions/docs/openapi-spec.yaml`. The users routes keep their shape. Ids outside 1 to 2147483647 get 400.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/users/{id} | Read a user in the v1 shape | REQ-001 |
| GET | /api/v2/users/{id} | Read a user in the v2 shape | REQ-001 |

## Data Model Summary

No change. The full schema is in `src/typescript-nestjs-versions/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| User | typescript-nestjs-versions | id, given name, family name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> H[Header middleware]
    H --> R[Nest router]
    R --> P[ParseUserIdPipe]
    P --> V[v1 and v2 controllers]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Out-of-range id now 400 | none found | U1 |
| Header changes | none found | U1 |
| `.npmrc` | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/typescript-nestjs-versions/src/configure-app.ts` | c4fe144 | U1 |
| `src/typescript-nestjs-versions/src/versions/v1/users.controller.ts` | e845722 | U1 |
| `src/typescript-nestjs-versions/src/versions/v2/users.controller.ts` | e845722 | U1 |
| `src/typescript-nestjs-versions/src/users/parse-user-id.pipe.ts` | new | U1 |
| `src/typescript-nestjs-versions/test/api/hardening.spec.ts` | new | U1 |
| `src/typescript-nestjs-versions/test/system/live-server.spec.ts` | c4fe144 | U1 |
| `src/typescript-nestjs-versions/.npmrc` | new | U2 |
| `src/typescript-nestjs-versions/test/unit/supply-chain.spec.ts` | new | U2 |
| `.github/workflows/typescript-nestjs-versions.yml` | e845722 | U2 |
| `src/typescript-nestjs-versions/README.md` | c4fe144 | U3 |
| `src/typescript-nestjs-versions/component.yml` | 4a2609f | U3 |
| `src/typescript-nestjs-versions/package.json` | c4fe144 | U3 |
| `src/typescript-nestjs-versions/docs/interface-contract.md` | c4fe144 | U3 |
| `src/typescript-nestjs-versions/docs/openapi-spec.yaml` | c4fe144 | U3 |
| `src/typescript-nestjs-versions/docs/dependencies.md` | e845722 | U3 |
| `src/typescript-nestjs-versions/docs/risk.md` | e845722 | U3 |
| `src/typescript-nestjs-versions/docs/scope.md` | 4a2609f | U3 |
| `src/typescript-nestjs-versions/docs/test-coverage.md` | c4fe144 | U3 |

## Concurrency plan

Units: U1 (REQ-001 reduced surface), U2 (REQ-002 scriptless, pinned build), U3 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `configure-app.ts`, the pipe, both controllers, API and live tests | 1 | One `node_modules` and one Jest run per batch | `node_modules`, `coverage/` |
| U2 | U1 | `.npmrc`, the workflow, supply-chain test | 2 | Reinstalls the `node_modules` that U1 uses | `node_modules`, `package-lock.json` |
| U3 | U2 | `docs/`, component docs, README, `component.yml`, `package.json` | 3 | Documents the final state of U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The npm registry stays reachable from the build host and CI | No install, no tests |

## Open Questions

None.
