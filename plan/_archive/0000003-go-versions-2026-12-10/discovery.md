---
title: "Discovery - 0000003-go-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000003-go-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ sits beside plan/_archive/0000002-typescript-nestjs-versions-2026-12-10` |
| Git pre-flight | `claude/zealous-feynman-l3fomx starts at origin/main 9500529 (PR #3, pack update)` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.2.0`
- Prior features: `0000002-typescript-nestjs-versions` (2026-12-10) shipped the last row.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: `python-fastapi-versions` and `typescript-nestjs-versions`. Each owns its own in-memory seed.
- Go toolchain: `go1.24.7` installed. The host blocks `go.dev`, so the latest Go release is unknown. The module proxy `proxy.golang.org` is reachable.
- Go 1.22 and later route `GET /path/{id}` patterns in `net/http`, so the prototype needs no third-party router.
- Open backlog: 0000008 (sunset headers). It serves no Go row, so it stays.
- Baseline: 54 tests passed, 0 failed, in a clean clone. The pack update in PR #3 fixed the inherited `pack-tests` failure.
