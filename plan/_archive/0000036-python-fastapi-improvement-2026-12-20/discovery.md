---
title: "Discovery - 0000036-python-fastapi-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000036-python-fastapi-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 24 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main c5a63fe, PR 29 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.24.0`. Next minor: `0.25.0`.
- Prior features: row 1 built the FastAPI prototype. Row 10 added sunset headers. Row 24 of the first sweep closed its security findings (ADR-0030). Row 23 reviewed it.
- Constraining ADRs: ADR-0002, ADR-0004, ADR-0021, ADR-0029, ADR-0030, ADR-0037, ADR-0038.
- Data ownership: `python-fastapi-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- The app adds no CORS middleware, so it sends no CORS header.
- Repo instructions: None.
- Backlog pickup: 0000044 serves this row, so the brief pulls it in. The other six entries serve later rows.
- Baseline: started at 2026-12-20T19:40:09Z in a clean clone. Output: `/tmp/claude-0/s/572534827729/scratchpad/baseline36.out`.
