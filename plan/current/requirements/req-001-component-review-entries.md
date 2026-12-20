---
title: "Requirement: REQ-001 - component review entries"
summary: "Eight backlog entries hold verified findings and a coverage figure, one per component."
status: "draft"
version: "0.23.0"
---
# Requirement: REQ-001 - component review entries

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-code-review-sweep
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I read one entry per component with verified findings and coverage, so that each fix starts from evidence.

## Functional Requirements
- One backlog entry per component under `plan/backlog/{id}-{component}-review/entry.md`, eight in all.
- Each entry has a findings table with id, severity, category, location, finding, evidence, and suggested fix.
- Each entry states the measured line coverage and the command, or an estimate marked as such.
- Each entry names the roadmap row that picks it up.
- No entry copies a credential.

## Acceptance Criteria
- [ ] AC-1: Eight entries
  - Given the eight review reports
  - When the agent files them
  - Then `plan/backlog/` holds one entry per component
  - And `plan/backlog/index.md` lists all eight
- [ ] AC-2: Evidence per finding
  - Given any entry
  - When a reader checks a finding
  - Then the row quotes code or tool output as evidence
- [ ] AC-3: Coverage figure
  - Given any entry
  - When a reader looks for coverage
  - Then the entry states a measured figure with its command, or an estimate marked as such

## Dependencies
- None.
