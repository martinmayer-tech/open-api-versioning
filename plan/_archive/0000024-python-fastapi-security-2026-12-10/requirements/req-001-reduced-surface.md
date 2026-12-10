---
title: "Requirement: REQ-001 - reduced surface"
summary: "The app serves only the users routes, bounds the id, and sends nosniff on every response."
status: "draft"
version: "0.15.0"
---
# Requirement: REQ-001 - reduced surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I get only the users routes with bounded ids, so that the app exposes no extra surface.

## Functional Requirements
- `/docs`, `/redoc`, and `/openapi.json` answer 404 (S-007).
- Both versions take an id from 1 to 2147483647. Any other integer gets the existing 422 (S-008).
- Every response carries `X-Content-Type-Options: nosniff`, the 404 and 422 included (ADR-0029).
- The users contract stays unchanged for ids in range.

## Acceptance Criteria
- [ ] AC-1: Docs routes are gone
  - Given the app runs
  - When a client sends `GET /docs`, `GET /redoc`, and `GET /openapi.json`
  - Then each status is `404`
- [ ] AC-2: Out-of-range ids get 422
  - Given the app runs
  - When a client sends `GET /api/v1/users/0`, `GET /api/v2/users/-1`, and `GET /api/v1/users/2147483648`
  - Then each status is `422`
  - And `GET /api/v1/users/1` still returns the user
- [ ] AC-3: Every response carries nosniff
  - Given the app runs
  - When a client gets a 200, a 404, and a 422
  - Then each response carries `X-Content-Type-Options: nosniff`

## Dependencies
- None.
