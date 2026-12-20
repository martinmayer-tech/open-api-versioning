---
title: "Requirement: REQ-002 - guards"
summary: "A misnamed version file stops the build, and a test catches any version file that names another."
status: "draft"
version: "0.30.0"
---
# Requirement: REQ-002 - guards

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see a misnamed version file stop the build and a test catch cross-version references, so no mistake passes in silence.

## Functional Requirements
- The build script fails and names each file in `src/versions` that starts with v, holds a digit, and breaks the `vN.rs` rule.
- A helper name with no digit, such as `validate.rs`, does not fail the build.
- The isolation test fails if a version file names another version, uses `super::`, or includes another file.

## Acceptance Criteria
- [ ] AC-1: Misnamed file
  - Given a versions folder that holds `v01.rs`
  - When the build script checks it
  - Then the check fails and names `v01.rs`
- [ ] AC-2: Isolation
  - Given a version file that holds `use super::v2;`
  - When the isolation check reads it
  - Then the check reports the reference

## Dependencies
- None.
