---
title: "Discovery - 0000035-code-review-sweep"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000035-code-review-sweep

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 22 runs and `src/` holds eight components |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main 50ec95a, PR 27 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.22.0`. Next minor: `0.23.0`.
- Prior features (`plan/_archive/`): rows 1 to 7 built the prototypes. Rows 10 to 16 added sunset headers. Rows 24 to 30 resolved security findings. Row 31 measured version separation.
- Constraining ADRs: ADR-0004 (local only, no auth), ADR-0029 (shared hardening baseline), ADR-0030 to ADR-0036 (accepted security findings per prototype), ADR-0037 (version separation ranking).
- Component and data-ownership map: seven prototypes each own their in-memory users store. `version-separation-metrics` owns `evidence.json` and the block in `docs/version-separation-comparison.md`.
- Repo instructions (`ravintio-overrides/instructions/`): None.
- Backlog: none open. Ids 0000035 to 0000043 reserved for rows 23 to 31.
- Baseline: started at 2026-12-20T19:02:19Z in a clean clone. Output: `/tmp/claude-0/s/572534827729/scratchpad/baseline.out`.
- Review dispatch: eight parallel review subagents started at 2026-12-20T19:02:19Z, one per component. Reports land in the session scratchpad.
