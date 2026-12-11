---
title: "Requirement: REQ-003 - pinned CI"
summary: "CI runs on a pinned image with a pinned SDK band, names exact action releases, and never cancels a run on main."
status: "draft"
version: "0.19.0"
---
# Requirement: REQ-003 - pinned CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I build on a pinned runner and SDK band, so that CI stays reproducible and gets servicing fixes.

## Functional Requirements
- The job runs on `ubuntu-26.04` with `dotnet-version: 10.0.4xx` (S-008).
- A step fails unless `dotnet --version` starts with `10.0.4`, and it prints the runtime list (S-009).
- Each `uses:` line pins a full SHA with an exact release comment (S-008).
- `cancel-in-progress` is false on `main` (S-008).
- The vulnerability scan stays.

## Acceptance Criteria
- [ ] AC-1: Pinned workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04`, the `10.0.4xx` band, the version check, the scan, and the `main` guard
- [ ] AC-2: Exact action pins
  - Given the workflow file
  - When a test reads each `uses:` line
  - Then each pins a full SHA with an exact release comment

## Dependencies
- None.
