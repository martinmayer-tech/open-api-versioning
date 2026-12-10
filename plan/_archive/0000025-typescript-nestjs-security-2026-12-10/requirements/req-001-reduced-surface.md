---
title: "Requirement: REQ-001 - reduced surface"
summary: "The app sends nosniff and no X-Powered-By on every response, and answers 400 for an id outside 1 to 2147483647."
status: "draft"
version: "0.16.0"
---
# Requirement: REQ-001 - reduced surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000025-typescript-nestjs-security
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I get bounded ids and no framework banner, so that the app exposes no extra surface.

## Functional Requirements
- No response carries `X-Powered-By` (S-006).
- Every response carries `X-Content-Type-Options: nosniff`, the Express 404 included (ADR-0029).
- Both versions take an id from 1 to 2147483647. Any other integer gets a 400 with the default Nest body (S-007).
- A non-integer id still gets the `ParseIntPipe` 400.

## Acceptance Criteria
- [ ] AC-1: Headers on every response
  - Given the app runs
  - When a client gets a 200, a 400, a 404 for an unknown id, and a 404 for an unknown route
  - Then each response carries `nosniff` and no `X-Powered-By`
- [ ] AC-2: Out-of-range ids get 400
  - Given the app runs
  - When a client sends `GET /api/v1/users/0`, `/api/v2/users/-1`, and `/api/v1/users/9007199254740993`
  - Then each status is `400`
  - And `GET /api/v1/users/2147483647` returns the `USER_NOT_FOUND` 404

## Dependencies
- None.
