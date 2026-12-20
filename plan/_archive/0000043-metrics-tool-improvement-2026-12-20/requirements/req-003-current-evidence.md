---
title: "Requirement: REQ-003 - current evidence"
summary: "The evidence cites current wiring ranges and every guard test that rows 24 to 30 added."
status: "draft"
version: "0.31.0"
---
# Requirement: REQ-003 - current evidence

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000043-metrics-tool-improvement
**Source:** US-003
**Priority:** must-have

## User Story

As a reader, I see the comparison measure current code and every guard that exists.

## Functional Requirements
- Each wiring range covers the lines that find, register, or mount versions, or add the retirement headers, in today's code.
- Each guard cell names the test that proves it, or null when none exists.
- A test checks that every cited file exists and every range falls inside its file.

## Acceptance Criteria
- [ ] AC-1: Guards cited
  - Given the refreshed evidence
  - When a test reads each guard path
  - Then each named test file exists
- [ ] AC-2: Ranges in bounds
  - Given the refreshed evidence
  - When the validator loads it
  - Then it passes, and the document block matches the new figures

## Dependencies
- None.
