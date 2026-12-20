---
title: "Requirement: REQ-004 - isolation and hygiene"
summary: "A test proves each version package imports no other, CI runs on main only, and both commands have tests."
status: "draft"
version: "0.27.0"
---
# Requirement: REQ-004 - isolation and hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I rely on a test that proves each version imports no other, and on `main`-only CI.

## Functional Requirements
- A test lists the imports of each `internal/versions/vN` package with `go list -deps` and fails if one imports another version package.
- The workflow triggers on `main` only.
- Each `main` package delegates to a `run` function that a test calls.

## Acceptance Criteria
- [ ] AC-1: Versions stay apart
  - Given each version package
  - When the isolation test lists its dependencies
  - Then no other `internal/versions/vN` package appears
- [ ] AC-2: Planted import fails
  - Given a test module where `v2` imports `v1`
  - When the isolation check runs on it
  - Then it reports the import
- [ ] AC-3: Main only
  - Given the workflow
  - When a test reads its triggers
  - Then they name `main` only

## Dependencies
- None.
