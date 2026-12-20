---
title: "Requirement: REQ-001 - host allowlist"
summary: "The app answers 400 to a request whose host is not a loopback name, and keeps its headers on the refusal."
status: "draft"
version: "0.27.0"
---
# Requirement: REQ-001 - host allowlist

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000038-go-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see a foreign `Host` get a JSON 400, so that no rebinding page reads the API.

## Functional Requirements
- A handler wrapper answers 400 with the error body `HOST_NOT_ALLOWED` unless `r.Host` is an allowed host.
- An allowed host is `localhost`, `127.0.0.1`, or `[::1]` in any case, with no port or a port from 1 to 65535.
- The wrapper checks `r.Host`, so an absolute-form target with a foreign authority gets the same 400.
- The refusal carries `nosniff`, and a retiring version's refusal carries the retirement headers.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: attacker.example`
  - Then the status is 400 with the `HOST_NOT_ALLOWED` body
  - And the response carries `nosniff`
- [ ] AC-2: Loopback hosts
  - Given the app
  - When a client sends `localhost:8080`, `127.0.0.1`, or `[::1]:8080`
  - Then the v1 user request answers 200
- [ ] AC-3: Absolute-form target
  - Given the app
  - When a client sends `GET http://attacker.example/api/v1/users/1` with `Host: localhost`
  - Then the status is 400

## Dependencies
- None.
