---
title: "Requirement: REQ-002 - loud discovery"
summary: "Start-up fails and names any package under app.api that is not a valid version package."
status: "draft"
version: "0.25.0"
---
# Requirement: REQ-002 - loud discovery

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see start-up fail on a misnamed or broken version package, so that no version vanishes without a word.

## Functional Requirements
- A version package name is `v`, then 1 to 9, then any digits.
- Any other subpackage of `app.api` stops start-up with an error that names it.
- A version package with no `APIRouter` named `router`, or with a `RETIREMENT` that is not a `Retirement`, stops start-up with an error that names it.

## Acceptance Criteria
- [ ] AC-1: Misnamed package
  - Given a package `V3`, `v3_beta`, `v0`, or `v01` under `app.api`
  - When the app starts
  - Then start-up raises an error that names the package
- [ ] AC-2: Broken package
  - Given a `vN` package with no `router`, or with a bad `RETIREMENT`
  - When the app starts
  - Then start-up raises an error that names the package and the attribute

## Dependencies
- None.
