---
title: "Discovery - 0000016-rust-axum-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000016-rust-axum-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/rust-axum-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #15) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.13.0`. The component version is `0.7.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0018 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- `build.rs` finds each `src/versions/vN.rs` file and writes `all()`. `build_app` nests each version router under `/api/vN`.
- The router serves only the canonical `/api/vN/` path. The discovery rejects `v01.rs`, and axum matches the raw path, so no alias reaches v1.
- The v1 error responses are a 404 and a 400 from `users::respond`. The router sends 405 for a wrong method and 404 from the fallback.
- Baseline: pending.
