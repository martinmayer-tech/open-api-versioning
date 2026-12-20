---
title: "Discovery - 0000037-typescript-nestjs-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000037-typescript-nestjs-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 25 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main 2d2906c, PR 30 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.25.0`. Next minor: `0.26.0`.
- Prior features: row 2 built the NestJS prototype. ADR-0031 closed its security findings. Row 23 reviewed it.
- Constraining ADRs: ADR-0004, ADR-0006, ADR-0021, ADR-0029, ADR-0031, ADR-0037, ADR-0038, ADR-0040.
- Data ownership: `typescript-nestjs-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- The app calls no `enableCors`, so it sends no CORS header.
- Node's HTTP parser keeps two `Host` headers and `req.headers.host` shows the first. A probe sent `localhost` then `evil.com` and got 200.
- `npm audit` lists 18 moderate advisories, all in dev dependencies. `npm audit --omit=dev` lists none.
- The local Node is major 22. CI pins major 24.
- Repo instructions: None.
- Backlog pickup: 0000045 serves this row, so the brief pulls it in. The other five entries serve later rows.
- Baseline: passed at 2026-12-20T20:08:20Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base25.log`.
