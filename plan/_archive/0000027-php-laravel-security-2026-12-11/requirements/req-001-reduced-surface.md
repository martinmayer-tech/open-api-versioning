---
title: "Requirement: REQ-001 - reduced surface"
summary: "Every response carries nosniff and no X-Powered-By, the INVALID_ID message quotes at most 64 bytes, and a trailing newline fails the id check."
status: "draft"
version: "0.18.0"
---
# Requirement: REQ-001 - reduced surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface.

## Functional Requirements
- Every response carries `X-Content-Type-Options: nosniff`, the 404 for an unknown route included (S-006).
- A global middleware removes `X-Powered-By` from each response (S-006).
- The `INVALID_ID` message quotes at most the first 64 bytes of the raw id, cut on a UTF-8 boundary, followed by `...` when cut (S-005).
- `UserId` matches `/^[0-9]{1,18}\z/`, so `1` followed by a newline fails with `INVALID_ID` (S-007).
- A short id keeps the existing message, such as `The id "abc" is not an integer.`

## Acceptance Criteria
- [ ] AC-1: nosniff everywhere
  - Given the app runs
  - When a client gets a 200, a 400, a 404 for an unknown id, and a 404 for an unknown route
  - Then each response carries `nosniff`
- [ ] AC-2: Capped echo
  - Given the app runs
  - When a client sends a 200-byte non-integer id
  - Then the 400 message quotes the first 64 bytes followed by `...`
  - And `GET /api/v1/users/abc` keeps its existing body
- [ ] AC-3: No newline alias
  - Given the app runs
  - When a client requests `/api/v1/users/1%0A`
  - Then the response is a 400 with `INVALID_ID`

## Dependencies
- None.
