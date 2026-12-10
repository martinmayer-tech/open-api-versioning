---
title: "Requirement: REQ-002 - loopback launch"
summary: "python -m app starts uvicorn on a loopback address without reload, and refuses any other address."
status: "draft"
version: "0.15.0"
---
# Requirement: REQ-002 - loopback launch

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I start the app bound to loopback, so that I can't expose it by mistake.

## Functional Requirements
- `python -m app` starts uvicorn on `HOST` and `PORT`, with defaults `127.0.0.1` and `8000` (S-009).
- It accepts `localhost` and any IPv4 or IPv6 loopback address.
- For any other `HOST`, it prints an error to stderr and exits with status 2 before it binds.
- It never turns on `--reload`.
- The README starts the app with `python -m app`.

## Acceptance Criteria
- [ ] AC-1: Loopback start
  - Given `HOST` is unset and `PORT` names a free port
  - When a developer runs `python -m app`
  - Then the app answers `GET /api/v1/users/1` on `127.0.0.1`
- [ ] AC-2: Non-loopback refused
  - Given `HOST` is `0.0.0.0`
  - When a developer runs `python -m app`
  - Then the process exits with status 2 and names the address on stderr
- [ ] AC-3: Loopback names accepted
  - Given the guard function
  - When it checks `localhost`, `127.0.0.1`, `127.0.0.2`, and `::1`
  - Then it accepts each one, and it refuses `0.0.0.0`, `::`, and `192.168.1.10`

## Dependencies
- None.
