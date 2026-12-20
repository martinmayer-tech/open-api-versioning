---
title: "Requirement: REQ-003 - host allowlist"
summary: "The app answers 400 to a Host header outside localhost, 127.0.0.1, and [::1]."
status: "draft"
version: "0.24.0"
---
# Requirement: REQ-003 - host allowlist

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000039-php-laravel-improvement
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I see the app reject a foreign `Host` header, so that a rebinding page cannot read the local API.

## Functional Requirements
- A prepended middleware answers 400 with a JSON body unless the host name, port stripped, is `localhost`, `127.0.0.1`, or `[::1]`.
- The 400 carries `nosniff`.
- Matching ignores letter case, as DNS does.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the running app
  - When a client sends `Host: evil.example`
  - Then the status is 400 with a JSON body
  - And the response carries `nosniff`
- [ ] AC-2: Loopback hosts
  - Given the running app
  - When a client sends `localhost:8000`, `127.0.0.1`, or `[::1]:8000` as the host
  - Then the v1 user request answers 200

## Dependencies
- None.
