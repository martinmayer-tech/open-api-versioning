---
title: "Discovery - 0000038-go-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000038-go-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 26 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main 7de0f3a, PR 31 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.26.0`. Next minor: `0.27.0`.
- Prior features: row 3 built the Go prototype. ADR-0032 closed its security findings. Row 23 reviewed it.
- Constraining ADRs: ADR-0004, ADR-0008, ADR-0021, ADR-0029, ADR-0032, ADR-0037, ADR-0038, ADR-0040, ADR-0041.
- Data ownership: `go-versions` owns its in-memory seed users. `version-separation-metrics` owns `evidence.json`.
- The module has no third-party dependency. CI runs `gofmt`, `go vet`, the race detector, a 90% gate on `internal/`, and govulncheck.
- Go's server answers 400 to two `Host` headers before any handler runs. For an absolute-form target it sets `r.Host` from the URL. A probe of `GET http://evil.com/...` with `Host: localhost` got 200.
- The comparison lists no Go test that proves the versions stay apart.
- The app sends no CORS header.
- Repo instructions: None.
- Backlog pickup: 0000046 serves this row, so the brief pulls it in. The other four entries serve later rows.
- Baseline: passed at 2026-12-20T20:28:00Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base26.log`.
