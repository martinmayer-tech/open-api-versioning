---
title: "Requirement: REQ-001 - measured evidence"
summary: "The CLI measures six separation criteria for each prototype from the code and a cited manifest."
status: "draft"
version: "0.22.0"
---
# Requirement: REQ-001 - measured evidence

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I run one command that measures how each prototype separates versions, so that the ranking rests on numbers from the code.

## Functional Requirements
- `node src/version-separation-metrics/cli.mjs` reads `evidence.json` and prints a Markdown block with one metrics row per prototype.
- The six criteria follow ADR-0037.
- The comment filter skips lines that start with `//`, `#`, `/*`, `*`, `--`, or `"""`, after leading spaces. A `#` followed by `[` starts a Rust or PHP attribute, so it counts as code.
- Source files have the extensions `.cs`, `.go`, `.java`, `.php`, `.py`, `.rs`, and `.ts`. The tool skips test files and build or dependency folders.
- A version name is `v` or `V` followed by digits, as a whole word or a path segment.
- The CLI exits 1 and names the path when a cited path does not exist.

## Acceptance Criteria
- [ ] AC-1: Rows from the repo
  - Given the repo and `evidence.json`
  - When the maintainer runs the CLI
  - Then it prints one row per prototype with the six measures
  - And it exits 0
- [ ] AC-2: Measures from fixtures
  - Given a fixture tree with a known count of version references, code lines, and comments
  - When the measure functions read it
  - Then each returns the known count
  - And comment lines count as zero
- [ ] AC-3: Missing citation
  - Given a manifest that cites a path that does not exist
  - When the CLI runs
  - Then it prints the path on standard error
  - And it exits 1

## Dependencies
- None.
