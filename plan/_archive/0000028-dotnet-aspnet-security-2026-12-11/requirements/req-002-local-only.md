---
title: "Requirement: REQ-002 - local only"
summary: "The app answers 400 to a foreign or empty Host, and exits with status 2 on a server address that is not loopback."
status: "draft"
version: "0.19.0"
---
# Requirement: REQ-002 - local only

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000028-dotnet-aspnet-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I reach the app only on loopback with a local `Host`, so that I can't expose it by mistake.

## Functional Requirements
- Host filtering allows `localhost`, `127.0.0.1`, and `[::1]` with any port. Any other `Host`, or none, gets a 400 (S-002).
- `LoopbackUrls` reads `urls`, `http_ports`, `https_ports`, and each `Kestrel:Endpoints:*:Url` from configuration (S-001).
- A URL host must be `localhost` or a loopback IP. `*`, `+`, `0.0.0.0`, `[::]`, and any port-only key count as every interface.
- On a refused address, `Program` prints the reason to stderr and exits with status 2 before it listens.

## Acceptance Criteria
- [ ] AC-1: Local Host only
  - Given the app runs
  - When a client sends `Host: localhost:5000`, `Host: evil.example`, and an HTTP/1.0 request with no `Host`
  - Then the first gets a 200 and the others get a 400
- [ ] AC-2: Address rule
  - Given `LoopbackUrls`
  - When it checks loopback URLs, `http://0.0.0.0:5055`, `http://*:5055`, `http://192.168.1.10:5055`, `http_ports=8080`, and a Kestrel endpoint on `0.0.0.0`
  - Then it passes the loopback URLs and refuses the rest
- [ ] AC-3: The app exits 2
  - Given the built app
  - When a developer runs it with `--urls http://0.0.0.0:5055`
  - Then it exits with status 2 and names the address on stderr

## Dependencies
- None.
