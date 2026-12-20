---
title: "Discovery - 0000040-dotnet-aspnet-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000040-dotnet-aspnet-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 27 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main ce6ff97, PR 32 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.27.0`. Next minor: `0.28.0`.
- Prior features: row 5 built the ASP.NET Core prototype. ADR-0034 closed its security findings. Row 23 reviewed it.
- Constraining ADRs: ADR-0004, ADR-0021, ADR-0029, ADR-0034, ADR-0037, ADR-0038, ADR-0040, ADR-0041, ADR-0042.
- Data ownership: `dotnet-aspnet-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- A live probe on 127.0.0.1 found that Kestrel and the host filter already answer 400 to these cases:
  - an absolute-form target with a foreign authority, or with a loopback authority and a foreign `Host`
  - two `Host` headers
  - `OPTIONS *` with a foreign `Host`
- Kestrel resolves `/api/v1/../v2/users/1` to v2 before routing, with no v1 header.
- A foreign `Host` gets the framework HTML 400 page. FastAPI, NestJS, and Go send a JSON `HOST_NOT_ALLOWED` body.
- A WebSocket upgrade request gets a plain 200, because the app maps no WebSocket endpoint.
- `evidence.json` lists no ASP.NET isolation guard and no bad-name guard. `ConventionTests` asserts a fixed count of 2 actions.
- Repo instructions: None.
- Backlog pickup: 0000048 serves this row, so the brief pulls it in. The other three entries serve later rows.
- Baseline: passed at 2026-12-20T20:48:12Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base40.txt`.
