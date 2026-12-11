---
title: "Requirement: REQ-001 - reduced surface"
summary: "Every response carries nosniff, and the INVALID_ID message quotes at most 64 bytes of the id."
status: "draft"
version: "0.20.0"
---
# Requirement: REQ-001 - reduced surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I get `nosniff` and a short error echo, so that the app exposes no extra surface.

## Functional Requirements
- Every response from the app carries `X-Content-Type-Options: nosniff`. That includes the 404 for an unknown version and the error dispatch (S-005).
- The `INVALID_ID` message quotes at most the first 64 UTF-8 bytes of the raw id, cut on a character boundary. It adds `...` when cut (S-004).
- A short id keeps the existing message, such as `The id "abc" is not an integer.`

## Acceptance Criteria
- [ ] AC-1: nosniff everywhere
  - Given the app runs on Tomcat
  - When a client gets a 200, a 400, and a 404 for an unknown id, version, or path
  - Then each response carries `nosniff`
- [ ] AC-2: Capped echo
  - Given the app runs
  - When a client sends a 200-byte non-integer id
  - Then the 400 message quotes the first 64 bytes followed by `...`
  - And `GET /api/v1/users/abc` keeps its existing body
- [ ] AC-3: Whole characters
  - Given the echo cap
  - When the 64th byte falls inside a multi-byte character
  - Then the message stops before that character

## Dependencies
- None.
