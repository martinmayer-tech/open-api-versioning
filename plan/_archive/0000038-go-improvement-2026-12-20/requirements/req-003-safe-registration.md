---
title: "Requirement: REQ-003 - safe registration"
summary: "Start-up fails on a retirement for an unknown version, and the name rule refuses v0 and v01."
status: "draft"
version: "0.27.0"
---
# Requirement: REQ-003 - safe registration

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I see start-up fail on a retirement for an unknown version or a `v01` name.

## Functional Requirements
- `NewWith` panics and names the version when a retirement has no registered factory.
- The registry and the generator accept a name of `v`, then 1 to 9, then digits, and refuse `v0` and `v01`.

## Acceptance Criteria
- [ ] AC-1: Unknown retirement
  - Given a retirement for `v11` and a registry with `v1` only
  - When the app builds its handler
  - Then it panics with a message that names `v11`
- [ ] AC-2: Bad name
  - Given the registry
  - When a package registers `v01` or `v0`
  - Then it panics with a message that names the version

## Dependencies
- None.
