---
title: "Requirement: REQ-003 - guards and tests"
summary: "A test proves each version package uses no other, a bad package name stops start-up, and tests cover each start-up path."
status: "draft"
version: "0.29.0"
---
# Requirement: REQ-003 - guards and tests

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Source:** US-003
**Priority:** should-have

## User Story

As a maintainer, I rely on a test that proves each version uses no other, a loud bad-name check, and tests for each start-up path.

## Functional Requirements
- A test reads each source file under `versions/vN` and each class signature, and fails if one names another version package.
- A controller in a package such as `versions.v01` or `versions.v0` stops start-up with a message that names the package.
- Tests cover the start success path, a rethrown start failure, and a `[::1` address.

## Acceptance Criteria
- [ ] AC-1: Versions stay apart
  - Given each version package
  - When the isolation test runs
  - Then no other version package appears
  - And a planted reference fails the check
- [ ] AC-2: Bad package name
  - Given a controller in `versions.v01`
  - When the handler mapping registers it
  - Then start-up throws a message that names the package

## Dependencies
- None.
