---
title: "Discovery - 0000026-go-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000026-go-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/go-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #19) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.16.0`. The component version is `0.4.0`.
- Source: backlog 0000019 lists 7 open findings from the 0000003 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0008 (version registry by `init()`), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-002: `cmd/server/main.go` takes `ADDR` with no check, so `0.0.0.0:8080` or `:8080` binds every interface.
  - S-004: the `INVALID_ID` message echoes the raw path value with no length cap.
  - S-005: `writeJSON` sets no `nosniff`. The `ServeMux` 404 and 405 replies carry none either.
  - S-006: a planted `internal/versions/vN` package runs its `init()` at start.
  - S-007: CI runs `govulncheck@v1.10.0` through `go run`. The Go checksum database verifies the module, not a hash in the repo.
  - S-008: the checkout comment names `v4`, and the job uses `ubuntu-latest`. `setup-go` reads `go 1.27` from `go.mod`, so the patch release floats.
  - S-012: `cancel-in-progress: true` also cancels runs on `main`.
- The build host runs Go 1.27.0.
- Baseline: pending.
