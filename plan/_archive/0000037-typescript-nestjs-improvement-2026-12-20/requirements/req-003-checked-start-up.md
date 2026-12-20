---
title: "Requirement: REQ-003 - checked start-up"
summary: "A bad PORT stops start-up with a clear message and exit code 1."
status: "draft"
version: "0.26.0"
---
# Requirement: REQ-003 - checked start-up

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I see a bad `PORT` stop start-up with a clear message, so that the app never binds a random port.

## Functional Requirements
- A tested module turns the environment into a listen address: `127.0.0.1` and `PORT`, default 3000.
- `PORT` must be a whole number from 1 to 65535 with no sign or leading zero. Any other value throws an error that quotes at most 16 characters of it.
- `bootstrap()` logs a failure and sets the exit code to 1.

## Acceptance Criteria
- [ ] AC-1: Bad port
  - Given `PORT` is `abc`, an empty string, `0`, or `65536`
  - When the address module runs
  - Then it throws an error that names `PORT`
- [ ] AC-2: Good port
  - Given `PORT` is unset or `8080`
  - When the address module runs
  - Then it returns `127.0.0.1` with port 3000 or 8080

## Dependencies
- None.
