---
title: "Requirement: REQ-002 - host rule"
summary: "A foreign host gets a JSON 400 from a read-only allowlist, and the framework filter stays behind it."
status: "draft"
version: "0.28.0"
---
# Requirement: REQ-002 - host rule

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see a foreign `Host` get a JSON 400 from a read-only allowlist, so that every prototype answers alike.

## Functional Requirements
- The allowlist is an `IReadOnlyList<string>`, and the host filter gets a copy.
- An outer middleware answers 400 with the error body `HOST_NOT_ALLOWED` unless the host is `localhost`, `127.0.0.1`, or `[::1]`, with any port.
- The refusal carries `nosniff`, and the framework host filter sends no HTML page.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: evil.example`
  - Then the status is 400 with the `HOST_NOT_ALLOWED` JSON body
  - And the response carries `nosniff`
- [ ] AC-2: Loopback hosts
  - Given the app
  - When a client sends `localhost`, `127.0.0.1`, or `[::1]` with a port
  - Then the v2 user request answers 200
- [ ] AC-3: Read-only allowlist
  - Given the allowlist
  - When a test reads its type
  - Then it allows no write

## Dependencies
- None.
