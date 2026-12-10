---
title: "Discovery - 0000025-typescript-nestjs-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000025-typescript-nestjs-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/typescript-nestjs-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #18) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.15.0`. The component version is `0.3.0`.
- Source: backlog 0000018 lists 5 open findings from the 0000002 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0029 (the shared hardening baseline), ADR-0030 (the FastAPI precedent).
- Each finding checked again on `main`:
  - S-002: no longer holds. The workflow already runs `npm audit --omit=dev --audit-level=high` after `npm ci`.
  - S-004: partly holds. `package.json` now has `engines`. The workflow still uses `ubuntu-latest`, asserts no Node version, and has no `concurrency` group. The last CI run used the `ubuntu-26.04` image with Node 24.22.3.
  - S-005: holds. `npm ci` runs the install scripts of `@swc/core` and `@parcel/watcher`.
  - S-006: holds. Express sends `X-Powered-By`. The default 404 body echoes the path.
  - S-007: holds. `ParseIntPipe` accepts `-1` and `9007199254740993`, and the 404 echoes the rounded id.
- A spike ran `npm ci --ignore-scripts` on a scratch copy. All 50 tests and `tsc --noEmit` passed.
- `src/main.ts` already listens on `127.0.0.1`. No finding names the bind address or the `Host` header.
- Baseline: pending.
