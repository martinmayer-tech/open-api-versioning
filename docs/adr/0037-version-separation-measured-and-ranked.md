---
title: "ADR 0037: version separation measured by a zero-dependency Node.js tool and ranked by rank sums"
summary: "A Node.js tool measures how each prototype separates versions, ranks the seven by summed criterion ranks, and fails CI when the comparison document drifts."
status: "accepted"
component: "version-separation-metrics"
version: "0.22.0"
---
# ADR-0037 - version separation measured by a zero-dependency Node.js tool and ranked by rank sums

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Component:** version-separation-metrics
**Decided by:** agent
**Date:** 2026-12-12T01:39:49Z

## Context

The north star asks which prototype separates versions best and is easiest to maintain and govern. It asks for a ranking based on evidence from the code, the tests, and the ADRs. A ranking written by hand goes stale as soon as a prototype changes.

## Decision

- A new component, `version-separation-metrics`, lives in `src/version-separation-metrics/`. It uses Node.js 22 ES modules and `node:test`, with no npm dependency.
- It owns `evidence.json`. Each entry names a prototype's version folders, wiring files, add-a-version steps, and guard tests. Each fact cites a repo path. The tool reads the prototypes and never writes to them.
- It scores six criteria. Lower is better on each:

| Criterion | Measure | Source |
|-----------|---------|--------|
| Central references | Code lines outside the version folders that name a version, comments excluded | Measured |
| Wiring size | Non-blank, non-comment lines in the wiring files | Measured from cited files |
| Version module size | Non-blank, non-comment lines in the v2 folder | Measured |
| Retirement locality | 0 when the v1 retirement declaration sits inside the v1 folder, else 1 | Measured from the cited file |
| Add-a-version steps | Edits outside the new folder plus extra commands | Cited manifest facts |
| Missing guard rails | Three minus the guard kinds a cited test proves | Cited test files |

- To rank a criterion, the tool sorts the seven from lowest to highest value. A prototype's rank is its position in that order. Ties share the lower rank. Its total is the sum of its six ranks. The lowest total wins. A tie goes to fewer add-a-version steps, then fewer central references, then name order.
- `--check` compares the generated block of `docs/version-separation-comparison.md` with fresh output and exits 1 on any difference. A CI job runs it with the tests.
- CLI system tests stand in for the quality bar's API system tests. They run the CLI on the repo and on fixture trees.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Hand-written comparison only | No code | No check against drift, and no number can be traced | The north star asks for evidence |
| Weighted score | Ranks what matters most higher | Weights invite tuning towards a chosen winner | Rank sums need no weights to defend |
| Add a v3 to each prototype and count the diff | Measures the real change | Edits seven prototypes and needs seven toolchains | Out of scope. The cited convention tests already add a v3 in most prototypes |
| A Python or shell tool | Python is on the runner | The pack scripts and their tests use Node.js | One script language means one toolchain to maintain |

## Consequences

**Positive:**
- Each number in the ranking traces to a file, and CI fails when a number drifts.
- The tool has no npm dependency, so it adds no supply chain risk.

**Negative:**
- Static measures miss costs that show only at run time, such as start-up scan time.
- The comment filter works per line, so a multi-line comment body without markers counts as code.

**Risks:**
- A manual fact in `evidence.json` can go stale without a path change. The document lists each manual fact with its citation, so a review can catch it.

## Related ADRs

- ADR-0002 - related-to
- ADR-0006 - related-to
- ADR-0008 - related-to
- ADR-0010 - related-to
- ADR-0012 - related-to
- ADR-0015 - related-to
- ADR-0018 - related-to
