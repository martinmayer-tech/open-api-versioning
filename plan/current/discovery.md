---
title: "Discovery - 0000011-typescript-nestjs-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000011-typescript-nestjs-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/typescript-nestjs-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #10) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.8.0`. The component version is `0.2.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0006 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- `src/versions/load-version-modules.ts` mounts each `vN` folder by its `version.module` file.
- `configureApp` in `src/configure-app.ts` sets the `api` prefix and URI versioning for both the server and the tests.
- The v1 error responses are a 404 from `UserNotFoundFilter` and a 400 from `ParseIntPipe`.
- Baseline: pending.
