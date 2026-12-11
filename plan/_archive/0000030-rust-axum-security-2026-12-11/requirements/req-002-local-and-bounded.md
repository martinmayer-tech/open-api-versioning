---
title: "Requirement: REQ-002 - local and bounded"
summary: "The app refuses a non-loopback ADDR and a foreign Host, and it closes a connection that sends its header block too slowly."
status: "draft"
version: "0.21.0"
---
# Requirement: REQ-002 - local and bounded

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I run the app on loopback, safe from foreign hosts and slow clients, so that I avoid exposure.

## Functional Requirements
- `check_addr` parses `ADDR` as a socket address and maps `localhost:N` to `127.0.0.1:N`. It refuses a host name, a missing port, and any address that is not loopback (S-001).
- `main` prints the refusal to stderr and exits with status 2 before it binds.
- The host layer in `serve()` answers 400 unless the request holds one `Host` header naming `localhost`, `127.0.0.1`, or `[::1]` with any port. An absolute-form target must name the same hosts (S-002).
- `serve()` closes a connection whose header block takes over 10 seconds, and it holds at most 256 open connections (S-003).

## Acceptance Criteria
- [ ] AC-1: Local Host only
  - Given the app runs through `serve()`
  - When a client sends a local `Host`, a foreign `Host`, no `Host`, two `Host` headers, and a foreign absolute-form target
  - Then the first gets a 200 and the others get a 400 with `nosniff`
- [ ] AC-2: Address rule
  - Given `check_addr`
  - When it checks `127.0.0.1:8080`, `[::1]:8080`, `localhost:8080`, `0.0.0.0:8080`, `[::]:8080`, `192.168.1.10:8080`, `example.com:8080`, and `127.0.0.1`
  - Then it passes the first 3 and refuses the rest
  - And the binary exits 2 on `ADDR=0.0.0.0:18140`
- [ ] AC-3: Slow clients lose the connection
  - Given the app runs with a short header timeout
  - When a client sends half a header block, or nothing
  - Then the server closes the connection after the timeout

## Dependencies
- None.
