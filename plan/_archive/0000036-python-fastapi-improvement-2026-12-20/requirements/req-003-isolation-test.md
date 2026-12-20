---
title: "Requirement: REQ-003 - real isolation test"
summary: "A subprocess test imports each version and proves no other version loads."
status: "draft"
version: "0.25.0"
---
# Requirement: REQ-003 - real isolation test

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I rely on a test that imports one version and proves the other stays unloaded, so that the separation claim holds.

## Functional Requirements
- For each version package, a fresh Python process imports it and lists the other version modules in `sys.modules`.
- The test fails when the process holds any other version module.

## Acceptance Criteria
- [ ] AC-1: Versions stay apart
  - Given the v1 and v2 packages
  - When the test imports each in a fresh process
  - Then no other version module appears in `sys.modules`
- [ ] AC-2: Planted import fails
  - Given a scratch version package that imports `app.api.v2` through `importlib`
  - When the test logic checks it
  - Then it reports the cross-version import

## Dependencies
- None.
