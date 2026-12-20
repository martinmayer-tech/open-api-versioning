---
title: "Requirement: REQ-001 - host allowlist and safe errors"
summary: "The app answers 400 to a foreign Host, and every response, a 500 included, carries nosniff."
status: "draft"
version: "0.25.0"
---
# Requirement: REQ-001 - host allowlist and safe errors

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see a foreign `Host` refused and a 500 with its headers, so that no rebinding page reads the API.

## Functional Requirements
- An ASGI middleware outside the error handling answers 400 with a JSON error body to a foreign host.
- The allowed names are `localhost`, `127.0.0.1`, and `[::1]` in any case, with no port or a port from 1 to 65535.
- Every response carries `nosniff`, a 500 and the host refusal included.
- A retiring version's responses carry the retirement headers, a 500 and the host refusal included.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: attacker.example`
  - Then the status is 400 with a JSON error body
  - And the response carries `nosniff`
- [ ] AC-2: Loopback hosts
  - Given the app
  - When a client sends `localhost:8000`, `127.0.0.1`, or `[::1]:8000`
  - Then the v1 user request answers 200
- [ ] AC-3: Headers on a 500
  - Given a v1 route that raises
  - When a client calls it
  - Then the status is 500
  - And the response carries `nosniff`, `Deprecation`, and `Sunset`

## Dependencies
- None.
