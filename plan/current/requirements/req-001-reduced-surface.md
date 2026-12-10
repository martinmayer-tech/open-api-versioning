---
title: "Requirement: REQ-001 - reduced surface"
summary: "Every response carries nosniff, and the INVALID_ID message quotes at most 64 bytes of the id."
status: "draft"
version: "0.17.0"
---
# Requirement: REQ-001 - reduced surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface.

## Functional Requirements
- Every response carries `X-Content-Type-Options: nosniff`, the mux 404 and 405 included (S-005).
- The `INVALID_ID` message quotes at most the first 64 bytes of the raw id, followed by `...` when cut (S-004).
- A short id keeps the existing message, such as `The id "abc" is not an integer.`

## Acceptance Criteria
- [ ] AC-1: nosniff everywhere
  - Given the app runs
  - When a client gets a 200, a 400, a 404 for an unknown id, a 404 for an unknown version, and a 405
  - Then each response carries `nosniff`
- [ ] AC-2: Capped echo
  - Given the app runs
  - When a client sends a 200-byte non-integer id
  - Then the 400 message quotes the first 64 bytes followed by `...`
  - And `GET /api/v1/users/abc` keeps its existing body

## Dependencies
- None.
