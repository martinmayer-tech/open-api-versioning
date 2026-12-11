---
title: "Requirement: REQ-002 - local only"
summary: "The app answers 400 to a foreign or empty Host, and refuses to start on a server address that is not loopback."
status: "draft"
version: "0.20.0"
---
# Requirement: REQ-002 - local only

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake.

## Functional Requirements
- `LocalOnlyFilter` allows `localhost`, `127.0.0.1`, and `[::1]` with any port. Any other `Host`, or none, gets a 400 with no body (S-002).
- `LoopbackAddress` passes `localhost` and a loopback IP literal. It refuses an empty value, `0.0.0.0`, `::`, a LAN IP, and any other host name (S-001).
- A web server customizer applies the rule to `server.address` before Tomcat binds.
- On a refused address, `Application` prints the reason to stderr and exits with status 2.

## Acceptance Criteria
- [ ] AC-1: Local Host only
  - Given the app runs
  - When a client sends `Host: localhost:8080`, `Host: evil.example`, and no `Host`
  - Then the first gets a 200 and the others get a 400
- [ ] AC-2: Address rule
  - Given `LoopbackAddress`
  - When it checks `127.0.0.1`, `::1`, `localhost`, an empty value, `0.0.0.0`, `::`, `192.168.1.10`, and `example.com`
  - Then it passes the first 3 and refuses the rest
- [ ] AC-3: The app exits 2
  - Given the app
  - When a developer starts it with `--server.address=0.0.0.0`
  - Then it returns status 2 and names the address on stderr

## Dependencies
- None.
