---
title: "Discovery - 0000012-go-sunset"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000012-go-sunset

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/go-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #11) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.9.0`. The component version is `0.3.0`.
- Source: backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` headers.
- Constraining ADRs: ADR-0008 (version convention), ADR-0004 (no auth), ADR-0021 (the shared header values and the per-row split).
- Precedent: 0000010 added the same headers to the FastAPI prototype (ADR-0022).
- Each `vN` package calls `versions.Register` in `init()`. `internal/versions/all/all_gen.go` links every package.
- `app.NewFrom` mounts each factory under `/api/vN/` with `http.StripPrefix` on one `http.ServeMux`.
- The v1 error responses are a 404 and a 400 from `users.Handler`. The inner `ServeMux` also sends 405 for a wrong method.
- Baseline: pending.
