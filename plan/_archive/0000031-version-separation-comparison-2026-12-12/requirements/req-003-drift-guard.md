---
title: "Requirement: REQ-003 - drift guard"
summary: "--check fails when the document's generated block differs from fresh output, and CI runs it on each pull request."
status: "draft"
version: "0.22.0"
---
# Requirement: REQ-003 - drift guard

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-version-separation-comparison
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I get a CI job that fails when the comparison no longer matches the code, so that the document stays true.

## Functional Requirements
- `--check` reads the block between `<!-- metrics:start -->` and `<!-- metrics:end -->` in the document. It exits 1 and prints a diff hint when the block differs from fresh output.
- `--write` replaces that block with fresh output.
- `.github/workflows/version-separation-metrics.yml` runs the tests and `--check` on each pull request to `main`, and on a push to `main`. It runs on any change under `src/`, so a prototype change triggers it.

## Acceptance Criteria
- [ ] AC-1: Stale block fails
  - Given a document whose block differs from fresh output
  - When the maintainer runs `--check`
  - Then it exits 1
  - And it names the document
- [ ] AC-2: Write then check
  - Given a stale document copy
  - When the maintainer runs `--write` and then `--check`
  - Then `--check` exits 0
- [ ] AC-3: CI job
  - Given the workflow file
  - When a test reads it
  - Then it runs the tests and `--check` on pull requests and pushes to `main`
  - And it pins the runner image and each action by commit

## Dependencies
- REQ-001 and REQ-002.
