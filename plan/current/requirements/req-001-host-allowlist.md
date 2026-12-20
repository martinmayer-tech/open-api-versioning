---
title: "Requirement: REQ-001 - host allowlist"
summary: "The app answers 400 to a foreign Host or to two Host headers, and keeps its headers on the refusal."
status: "draft"
version: "0.26.0"
---
# Requirement: REQ-001 - host allowlist

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see a foreign or doubled `Host` get a JSON 400, so that no rebinding page reads the API.

## Functional Requirements
- The Express middleware answers 400 with a JSON error body unless the request carries exactly one allowed `Host` header.
- An allowed host is `localhost`, `127.0.0.1`, or `[::1]` in any case, with no port or a port from 1 to 65535.
- The refusal carries `nosniff`, and a retiring version's refusal carries the retirement headers.
- A unit test of the middleware covers each branch, the missing `req.url` included.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: attacker.example`
  - Then the status is 400 with a JSON error body
  - And the response carries `nosniff`
- [ ] AC-2: Loopback hosts
  - Given the app
  - When a client sends `localhost:3000`, `127.0.0.1`, or `[::1]:3000`
  - Then the v1 user request answers 200
- [ ] AC-3: Two Host headers
  - Given the app
  - When a client sends `Host: localhost` and then `Host: attacker.example`
  - Then the status is 400

## Dependencies
- None.
