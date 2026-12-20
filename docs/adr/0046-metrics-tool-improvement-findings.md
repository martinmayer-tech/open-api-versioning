---
title: "ADR 0046: metrics tool review findings closed"
summary: "Row 31 resolves all 12 findings of backlog entry 0000051 and refreshes the evidence that rows 24 to 30 left stale. The comparison now measures current code."
status: "proposed"
component: "version-separation-metrics"
version: "0.31.0"
---
# ADR-0046 - metrics tool review findings closed

**Feature:** 0000043-metrics-tool-improvement
**Decided by:** agent
**Date:** 2026-12-20T22:14:23Z

## Context

The code review sweep filed 12 findings for the metrics tool in backlog entry 0000051. Three are medium. One character in `evidence.json` could change the ranking with no error, and the walk followed symlinks outside the repo. Rows 24 to 30 also added guards and moved wiring lines that `evidence.json` does not cite. ADR-0037 sets the method, and ADR-0038 sets the closure rule.

## Decision

- VSM-01, VSM-05, VSM-06: the tool normalises each cited path once. A validator names the entry and the field for a missing field, an overlapping source root, or a line range outside its file.
- VSM-02: the walk skips every symlink, and a cited path outside the repo root fails.
- VSM-03, VSM-07, VSM-08, VSM-09: a bad flag prints one line and a usage line. `--check --write` fails. The markers match LF or CRLF. The direct-run guard compares real paths.
- VSM-04: the comment filter counts `#![`, a dereference, and `--` lines as code.
- VSM-10: the workflow requires Node major 24 and triggers on `main` only.
- VSM-11, VSM-12: one test covers each fix, and the timing check moves to its own test with headroom.
- The evidence cites today's wiring ranges and every guard test that rows 24 to 30 added. A test checks that each cited file exists.
- A line range covers only wiring statements. It leaves out import and package lines, unless the import itself links the versions, such as the Go blank import. Whole files still count in full. The old evidence counted imports for Go and NestJS only.
- FastAPI and ASP.NET Core now tie on the rank sum. The tool breaks the tie by name order, which says nothing about maintenance. The comparison reports a joint first place. It recommends FastAPI on a dynamic stack, since it has the least wiring. On a compiled stack, it recommends ASP.NET Core.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Resolve symlinks and require the real path inside the root | Counts linked code | Two rules to explain and test | No prototype uses a symlink, so skipping all is plain and safe |
| Keep the provisional figures | No evidence work | The recommendation rests on stale numbers | The north star asks for a current comparison |
| Recommend the tool's first place alone | Follows the table | The tie-break is name order, not evidence | The north star asks for an evidence-based choice |
| De-duplicate overlapping roots in silence | Lenient | Hides a manifest mistake | A loud failure matches ADR-0040 |

## Consequences

**Positive:**
- A manifest mistake fails loudly instead of moving the ranking.
- The comparison counts every guard that exists today.

**Negative:**
- The refreshed figures can change the ranking order.

**Risks:**
- A strict validator can reject a future evidence edit that the old tool took. The message names the entry and the field.

## Related ADRs

- ADR-0037 - related-to
- ADR-0038 - related-to
- ADR-0040 - related-to
