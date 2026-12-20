---
title: "Discovery - 0000043-metrics-tool-improvement"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000043-metrics-tool-improvement

> Created at the start of discovery (P0). Raw findings only. Decisions belong in `design.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds 30 runs beside eight components in `src/` |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main e5a4e56, PR 35 merged |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.30.0`. Next minor: `0.31.0`.
- Prior features: row 22 built the metrics tool. ADR-0037 sets its method. Row 23 reviewed it.
- Constraining ADRs: ADR-0029, ADR-0031, ADR-0037, ADR-0038, and ADR-0039 to ADR-0045.
- Data ownership: `version-separation-metrics` owns `evidence.json` and the generated block in `docs/version-separation-comparison.md`. It reads every prototype and writes none.
- A probe confirmed VSM-03: `cli.mjs --bogus` prints a Node stack trace.
- The workflow accepts any Node major from 22 and triggers on `master` too. Every other workflow now triggers on `main` only.
- `evidence.json` lists guards and wiring ranges from review time. Rows 24 to 30 added isolation and bad-name guards and moved wiring lines in six prototypes. Entry 0000051 lists each follow-up.
- Five wiring figures in the comparison are provisional until this row re-cites the ranges.
- Repo instructions: None.
- Backlog pickup: 0000051 serves this row, so the brief pulls it in. It is the last open entry.
- Baseline: passed at 2026-12-20T22:13:00Z. Output: `/tmp/claude-0/s/572534827729/scratchpad/base31.txt`.
