---
title: "Requirement: REQ-003 - quality baseline doc"
summary: "One living doc shows coverage and finding counts for every component."
status: "draft"
version: "0.23.0"
---
# Requirement: REQ-003 - quality baseline doc

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-code-review-sweep
**Source:** US-003
**Priority:** must-have

## User Story

As a reader, I see coverage and finding counts for every component on one page, so that I can compare them and track progress.

## Functional Requirements
- `docs/code-quality-baseline.md` has one row per component with coverage, counts by severity, and the backlog entry.
- `docs/manifest/code-quality-baseline.yml` lists every heading.

## Acceptance Criteria
- [ ] AC-1: One row per component
  - Given the doc
  - When a reader opens it
  - Then it shows eight rows with coverage and counts by severity
- [ ] AC-2: Docs check
  - Given the doc and its manifest
  - When `docs-check.mjs check` runs
  - Then it reports no error

## Dependencies
- None.
