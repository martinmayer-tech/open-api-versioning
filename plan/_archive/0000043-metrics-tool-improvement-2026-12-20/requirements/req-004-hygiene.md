---
title: "Requirement: REQ-004 - hygiene"
summary: "CI pins Node 24 exactly and runs on main only, and each edge case has its own test."
status: "draft"
version: "0.31.0"
---
# Requirement: REQ-004 - hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000043-metrics-tool-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I rely on an exact Node pin, `main`-only CI, and tests for each edge case.

## Functional Requirements
- The workflow fails unless the Node major is 24, and it triggers on `main` only.
- The comment filter counts `#![`, a dereference, and `--` lines as code.
- The timing check moves to its own test with headroom.

## Acceptance Criteria
- [ ] AC-1: Exact pin
  - Given the workflow
  - When a test reads it
  - Then it requires Node major 24 and names `main` only

## Dependencies
- None.
