---
title: "Requirement: REQ-004 - hygiene"
summary: "CI runs on main only, restore uses one pinned source, and the docs match the code."
status: "draft"
version: "0.28.0"
---
# Requirement: REQ-004 - hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I read current docs, `main`-only CI, and a pinned package source.

## Functional Requirements
- The workflow triggers on `main` only.
- A component `nuget.config` clears machine sources and maps every package to nuget.org.
- The README layout and the test count match the code, and the empty-id 404 is a listed quirk.

## Acceptance Criteria
- [ ] AC-1: Main only and one source
  - Given the workflow and `nuget.config`
  - When a test reads them
  - Then the triggers name `main` only and the config holds `<clear/>` and one source mapping
- [ ] AC-2: Empty id pinned
  - Given the app
  - When a client sends `GET /api/v1/users/`
  - Then the status is 404, and a test pins it

## Dependencies
- None.
