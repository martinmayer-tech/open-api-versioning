---
title: "Requirement: REQ-002 - improvement baseline ADR"
summary: "ADR-0038 sets the shared rules that rows 24 to 31 follow."
status: "draft"
version: "0.23.0"
---
# Requirement: REQ-002 - improvement baseline ADR

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-code-review-sweep
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I read one ADR with the shared rules for rows 24 to 31, so that every component meets one bar.

## Functional Requirements
- ADR-0038 states how a finding closes, the coverage floor, and the CI gate.
- ADR-0038 keeps ADR-0004 and ADR-0029 in force.

## Acceptance Criteria
- [ ] AC-1: Shared rules
  - Given ADR-0038
  - When a reader opens it
  - Then it states the closure rule, the coverage floor, and the CI gate
  - And it holds `**Decided by:** agent`
- [ ] AC-2: Index entry
  - Given `docs/decisions-index.md`
  - When a reader scans it
  - Then it lists ADR-0038

## Dependencies
- None.
