---
title: "Requirement: REQ-002 - host rule"
summary: "A foreign host gets a JSON 400 on every request form, with a port from 1 to 65535."
status: "draft"
version: "0.29.0"
---
# Requirement: REQ-002 - host rule

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I see a foreign `Host` get a JSON 400 on every request form, so that every prototype answers alike.

## Functional Requirements
- The host filter answers 400 with the error body `HOST_NOT_ALLOWED` unless the host is `localhost`, `127.0.0.1`, or `[::1]`, with a port from 1 to 65535.
- The refusal carries `nosniff`.
- `OPTIONS *` with a foreign host gets the same 400, or ADR-0044 records why Tomcat answers it first.

## Acceptance Criteria
- [ ] AC-1: Foreign host
  - Given the app
  - When a client sends `Host: evil.example`
  - Then the status is 400 with the `HOST_NOT_ALLOWED` JSON body
  - And the response carries `nosniff`
- [ ] AC-2: Port range
  - Given the app
  - When a client sends `Host: localhost:99999`
  - Then the status is 400
- [ ] AC-3: OPTIONS star
  - Given the app
  - When a client sends `OPTIONS *` with `Host: evil.example`
  - Then the status is 400

## Dependencies
- None.
