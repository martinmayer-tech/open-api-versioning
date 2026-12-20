---
title: "Requirement: REQ-001 - host rule"
summary: "A foreign host gets a JSON 400 on every request form, with a port from 1 to 65535."
status: "draft"
version: "0.30.0"
---
# Requirement: REQ-001 - host rule

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see a foreign `Host` get a JSON 400 with a port from 1 to 65535, so that every prototype answers alike.

## Functional Requirements
- The host layer answers 400 with the error body `HOST_NOT_ALLOWED` unless the request holds one local `Host` and any absolute-form authority is local too.
- A local host is `localhost`, `127.0.0.1`, or `[::1]`, with an optional port from 1 to 65535 and no leading zero.
- The refusal carries `nosniff`, and `OPTIONS *` gets the same answer.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: evil.example`
  - Then the status is 400 with the `HOST_NOT_ALLOWED` JSON body
  - And the response carries `nosniff`
- [ ] AC-2: Port range
  - Given the app
  - When a client sends `Host: localhost:99999`, `localhost:0`, or `localhost:080`
  - Then the status is 400
- [ ] AC-3: OPTIONS star
  - Given the app
  - When a client sends `OPTIONS *` with `Host: evil.example`
  - Then the status is 400 with the `HOST_NOT_ALLOWED` JSON body

## Dependencies
- None.
