---
title: "Discovery - 0000042-rust-axum-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000042-rust-axum-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 29 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main 2114803, PR 34 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.29.0`. Next minor: `0.30.0`.
- Prior features: row 5 built the axum prototype. ADR-0036 closed its security findings. Row 23 reviewed it.
- Constraining ADRs: ADR-0004, ADR-0018, ADR-0020, ADR-0021, ADR-0028, ADR-0029, ADR-0036, ADR-0037, ADR-0038, ADR-0040.
- Data ownership: `rust-axum-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- A live probe on 127.0.0.1 found:
  - A foreign, missing, or repeated `Host` gets an empty 400 with `nosniff`. Five other prototypes send a JSON `HOST_NOT_ALLOWED` body.
  - `Host: localhost:99999`, `localhost:0`, and `localhost:080` get 200, as RS-05 reports.
  - `OPTIONS *` with a foreign host gets the empty 400, so the host layer sees it.
  - An absolute-form target with a foreign authority gets 400.
  - `/api/v1/../v2/users/1` gets the v1 404 with v1 headers, because axum routes it to the v1 router. `/api/v2/../v1/users/1` carries none.
  - Encoded and overflowing versions get an empty 404 with no header. No probe got a 500.
  - No route upgrades a WebSocket.
- `build.rs` only warns on a misnamed version file such as `v01.rs`. ADR-0040 counts only a loud failure as a guard.
- `misnamed` flags any `v*.rs` name, so a helper such as `validate.rs` would count as misnamed.
- The isolation test looks for `vM::` and `versions::` only, so `use super::v2;` passes it.
- Repo instructions: None.
- Backlog pickup: 0000050 serves this row, so the brief pulls it in. Entry 0000051 serves row 31.
- Baseline: passed at 2026-12-20T21:44:00Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base30.txt`.
