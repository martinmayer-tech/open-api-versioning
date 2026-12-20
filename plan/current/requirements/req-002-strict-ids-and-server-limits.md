---
title: "Requirement: REQ-002 - strict ids and server limits"
summary: "An id is 1 to 2147483647 with no sign or leading zero, and the server bounds each connection."
status: "draft"
version: "0.27.0"
---
# Requirement: REQ-002 - strict ids and server limits

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see one canonical id form and bounded connections, so that ids stay unambiguous.

## Functional Requirements
- An id matches `[1-9][0-9]*` and is at most 2147483647. Any other id gets 400 `INVALID_ID`.
- The 400 message reads `The id "{id}" is not a whole number from 1 to 2147483647.` It quotes at most 64 bytes of the id.
- A tested function builds the `http.Server` with read, write, and idle timeouts and a 64 KiB header limit.

## Acceptance Criteria
- [ ] AC-1: Non-canonical ids
  - Given the app
  - When a client asks for user `+1`, `001`, `0`, or `2147483648`
  - Then the status is 400 with code `INVALID_ID`
- [ ] AC-2: Server limits
  - Given the server builder
  - When a test reads the server it returns
  - Then the read, write, and idle timeouts all hold a value above zero

## Dependencies
- None.
