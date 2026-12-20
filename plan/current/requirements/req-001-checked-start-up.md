---
title: "Requirement: REQ-001 - checked start-up"
summary: "Start-up resolves the retirements and checks each version namespace, so a bad declaration stops the start."
status: "draft"
version: "0.28.0"
---
# Requirement: REQ-001 - checked start-up

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see start-up fail on a bad retirement or a misnamed version namespace, so that no request meets a broken app.

## Functional Requirements
- `AppSetup.Build` resolves `RetiringVersions.All` once, before the app serves a request.
- Two `IVersionRetirement` classes for one version stop start-up with a message that names both types.
- A controller namespace under `Api.Versions` that is not `V`, then 1 to 9, then digits stops start-up with a message that names it.

## Acceptance Criteria
- [ ] AC-1: Duplicate retirement
  - Given two retirement classes in one version namespace
  - When the app builds
  - Then it throws a message that names both types
- [ ] AC-2: Bad version namespace
  - Given a controller in `Api.Versions.V01`
  - When the app builds
  - Then it throws a message that names the namespace

## Dependencies
- None.
