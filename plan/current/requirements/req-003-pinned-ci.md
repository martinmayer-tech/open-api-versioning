---
title: "Requirement: REQ-003 - pinned CI"
summary: "CI runs on a pinned image with a pinned Go release, names exact action releases, and never cancels a run on main."
status: "draft"
version: "0.17.0"
---
# Requirement: REQ-003 - pinned CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I build on a pinned runner and Go release, so that CI stays reproducible.

## Functional Requirements
- The job runs on `ubuntu-26.04` with `go-version: 1.27.0`, and a step fails unless `go version` reports it (S-008).
- Each `uses:` line pins a full SHA with an exact release comment (S-008).
- `cancel-in-progress` is false on `main` (S-012).
- The `govulncheck@v1.10.0` step stays (S-007).

## Acceptance Criteria
- [ ] AC-1: Pinned workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04`, `go-version: 1.27.0`, the version check, `govulncheck`, and the `main` guard
- [ ] AC-2: Exact action pins
  - Given the workflow file
  - When a test reads each `uses:` line
  - Then each pins a full SHA with an exact release comment

## Dependencies
- None.
