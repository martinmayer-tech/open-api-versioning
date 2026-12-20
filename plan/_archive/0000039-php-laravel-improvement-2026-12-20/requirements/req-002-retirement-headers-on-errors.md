---
title: "Requirement: REQ-002 - retirement headers on every v1 error"
summary: "A malformed v1 URL gets 400 with both retirement headers."
status: "draft"
version: "0.24.0"
---
# Requirement: REQ-002 - retirement headers on every v1 error

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000039-php-laravel-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a client, I get `Deprecation` and `Sunset` on a malformed v1 URL, so that the contract holds for every v1 response.

## Functional Requirements
- `AddRetirementHeaders` runs outside `ValidatePathEncoding`, so the framework 400 carries both headers.
- A feature test covers `/api/v1/users/%FF`.

## Acceptance Criteria
- [ ] AC-1: Malformed v1 URL
  - Given the running app
  - When a client requests `/api/v1/users/%FF`
  - Then the status is 400
  - And the response carries `Deprecation` and `Sunset`
- [ ] AC-2: v2 untouched
  - Given the running app
  - When a client requests `/api/v2/users/%FF`
  - Then the status is 400
  - And the response carries no `Sunset`

## Dependencies
- None.
