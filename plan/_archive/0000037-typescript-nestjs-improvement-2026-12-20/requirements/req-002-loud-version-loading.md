---
title: "Requirement: REQ-002 - loud version loading"
summary: "Start-up fails and names any folder under src/versions that is not a valid version folder."
status: "draft"
version: "0.26.0"
---
# Requirement: REQ-002 - loud version loading

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see start-up fail and name a broken version folder, so that no version vanishes without a clear cause.

## Functional Requirements
- A version folder name is `v`, then 1 to 9, then any digits.
- Start-up throws an error that names the folder in each of these cases:
  - any other folder name
  - a folder with no `version.module`
  - a module with no `VersionModule` class
  - a `RETIREMENT` that is not a `Retirement`

## Acceptance Criteria
- [ ] AC-1: Misnamed folder
  - Given a folder named `v01` or `beta` under the versions folder
  - When the loader runs
  - Then it throws an error that names the folder
- [ ] AC-2: Broken folder
  - Given a `v3` folder with no `version.module`, or one that exports no `VersionModule`
  - When the loader runs
  - Then it throws an error that names the folder

## Dependencies
- None.
