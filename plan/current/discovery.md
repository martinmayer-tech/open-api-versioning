---
title: "Discovery - 0000002-typescript-nestjs-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000002-typescript-nestjs-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000001-python-fastapi-versions-2026-12-10/ present` |
| Git pre-flight | `claude/zealous-feynman-l3fomx at origin/main 4b61509` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.1.0`
- Prior features: `0000001-python-fastapi-versions` (2026-12-10), the FastAPI prototype.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: one component, `python-fastapi-versions`, owns its in-memory seed.
- npm registry reachable. Latest: `@nestjs/core` 12.6.3, `typescript` 7.0.2, `jest` 30.5.2, `@swc/jest` 0.2.39, `supertest` 7.3.2.
- Open backlog: 0000008 (sunset headers), 0000009 (pack-tests in a consumer repo).
- Inherited CI failure: `pack-tests` fails 3 tests on `main` (backlog 0000009).
