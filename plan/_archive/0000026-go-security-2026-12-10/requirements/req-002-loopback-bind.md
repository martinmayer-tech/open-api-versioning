---
title: "Requirement: REQ-002 - loopback bind"
summary: "The server refuses an ADDR whose host is empty or not loopback, and exits with status 2 before it listens."
status: "draft"
version: "0.17.0"
---
# Requirement: REQ-002 - loopback bind

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000026-go-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I start the server bound to loopback only, so that I can't expose it by mistake.

## Functional Requirements
- An empty `ADDR` gives `127.0.0.1:8080` (S-002).
- `ADDR` must split into host and port. The host must be `localhost` or a loopback IP.
- An empty host, such as `:8080`, binds every interface, so the server refuses it.
- On a refused value, `cmd/server` prints the reason to stderr and exits with status 2.

## Acceptance Criteria
- [ ] AC-1: Loopback values pass
  - Given `app.ListenAddr`
  - When it checks `""`, `127.0.0.1:9000`, `localhost:9000`, and `[::1]:9000`
  - Then it returns the address with no error
- [ ] AC-2: Other values fail
  - Given `app.ListenAddr`
  - When it checks `0.0.0.0:8080`, `:8080`, `[::]:8080`, `192.168.1.10:8080`, and `8080`
  - Then it returns an error
- [ ] AC-3: The binary exits 2
  - Given the built server
  - When a developer runs it with `ADDR=0.0.0.0:0`
  - Then it exits with status 2 and names the address on stderr

## Dependencies
- None.
