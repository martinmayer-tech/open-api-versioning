---
title: "Requirement: REQ-004 - hygiene"
summary: "CI runs on main only, and the coverage docs match the build."
status: "draft"
version: "0.29.0"
---
# Requirement: REQ-004 - hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I read current docs and `main`-only CI.

## Functional Requirements
- The workflow triggers on `main` only.
- `docs/test-coverage.md` and `component.yml` quote the measured coverage and test count.
- The unknown-version advice lives in its own class.

## Acceptance Criteria
- [ ] AC-1: Main only
  - Given the workflow
  - When a test reads its triggers
  - Then they name `main` only

## Dependencies
- None.
