# Execution Plan - NestJS code improvement

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Version:** 0.26.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each unit |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-host-allowlist.md](requirements/req-001-host-allowlist.md) | The app answers 400 to a foreign Host or to two Host headers, and keeps its headers on the refusal. |
| [req-002-loud-version-loading.md](requirements/req-002-loud-version-loading.md) | Start-up fails and names any folder under src/versions that is not a valid version folder. |
| [req-003-checked-start-up.md](requirements/req-003-checked-start-up.md) | A bad PORT stops start-up with a clear message and exit code 1. |
| [req-004-toolchain-and-hygiene.md](requirements/req-004-toolchain-and-hygiene.md) | One Node major, main-only CI, stricter compiler flags, distinct controller names, and no dead code. |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Quality | Line coverage of `src/` | 100% | `jest --coverage` in CI, gate at 90% |
| NFR-002 | Quality | Static checks | 0 `tsc --noEmit` errors with the stricter flags | CI step |
| NFR-003 | Performance | Live server p95 latency | Under 50 ms | `test/system/live-server.spec.ts` |

## API Summary

No endpoint changes. A foreign or doubled host gets 400 on every path.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | any | 400 for a foreign or doubled `Host` | REQ-001 |

## Data Model Summary

No change to the data model.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Seed user | typescript-nestjs-versions | id, name | none |

## Component Interactions

```mermaid
flowchart LR
    C[Client] --> M[Headers and host middleware]
    M --> N[Nest router and filters]
    N --> V[Version modules]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Middleware in `configure-app.ts` | `test/api/hardening.spec.ts`, `test/api/retirement.spec.ts`, `test/system/live-server.spec.ts` | U1 |
| Loader and start-up | `test/unit/load-version-modules.spec.ts`, `test/api/loading.spec.ts` | U2 |
| Workflow, engines, names | `test/unit/supply-chain.spec.ts`, `test/api/v1.spec.ts`, `test/api/v2.spec.ts` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/typescript-nestjs-versions/src/configure-app.ts` | 3370194 | U1 |
| `src/typescript-nestjs-versions/src/host-rule.ts` | new | U1 |
| `src/typescript-nestjs-versions/test/api/hardening.spec.ts` | 3370194 | U1 |
| `src/typescript-nestjs-versions/test/unit/host-rule.spec.ts` | new | U1 |
| `src/typescript-nestjs-versions/src/versions/load-version-modules.ts` | c4fe144 | U2 |
| `src/typescript-nestjs-versions/src/main.ts` | e845722 | U2 |
| `src/typescript-nestjs-versions/src/listen-address.ts` | new | U2 |
| `src/typescript-nestjs-versions/test/unit/load-version-modules.spec.ts` | c4fe144 | U2 |
| `src/typescript-nestjs-versions/test/unit/listen-address.spec.ts` | new | U2 |
| `src/typescript-nestjs-versions/package.json` | 3370194 | U3 |
| `src/typescript-nestjs-versions/tsconfig.json` | e845722 | U3 |
| `.github/workflows/typescript-nestjs-versions.yml` | 3370194 | U3 |
| `src/typescript-nestjs-versions/src/users/parse-user-id.pipe.ts` | 3370194 | U3 |
| `src/typescript-nestjs-versions/src/versions/v1/users.controller.ts` | 3370194 | U3 |
| `src/typescript-nestjs-versions/src/versions/v2/users.controller.ts` | 3370194 | U3 |
| `src/typescript-nestjs-versions/README.md` | 3370194 | U4 |
| `src/typescript-nestjs-versions/component.yml` | 3370194 | U4 |

## Concurrency plan

Units: U1 (REQ-001 host rule), U2 (REQ-002 and REQ-003 loader and start-up), U3 (REQ-004 toolchain and hygiene), U4 (living docs)

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `configure-app.ts`, `host-rule.ts`, hardening and host-rule tests | 1 | - | none |
| U2 | none | loader, `main.ts`, `listen-address.ts`, loader and address tests | 1 | - | none |
| U3 | U1, U2 | `package.json`, lock, `tsconfig.json`, workflow, pipe, controllers, supply-chain test | 2 | The stricter compiler flags check the files of U1 and U2 | `node_modules` |
| U4 | U3 | README, component docs, `component.yml`, `docs/` indexes | 3 | Documents the final state | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | An npm `overrides` entry can lift the dev-only minimatch without a breaking jest change. | ADR-0041 accepts TS-09 instead. |

## Open Questions

None.
