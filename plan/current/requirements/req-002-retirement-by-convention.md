---
title: "Requirement: REQ-002 - retirement by convention"
summary: "A version calls versions.Retire in its own init(), and the app adds the retirement headers to that version with no other edit."
status: "draft"
version: "0.10.0"
---
# Requirement: REQ-002 - retirement by convention

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-go-sunset
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I call `versions.Retire` in a version's own files, so that its responses carry the headers with no other edit.

## Functional Requirements
- `Retirement` holds a deprecation time and a sunset time, both in UTC.
- It returns `Deprecation` as `@` plus whole epoch seconds, as RFC 9745 sets.
- It returns `Sunset` as an IMF-fixdate in GMT, as RFC 8594 sets.
- It refuses a sunset time that does not come after the deprecation time.
- `versions.Retire` stores a `Retirement` under a version name in a process-wide map, as `versions.Register` does for factories.
- `app.New` wraps the handler of each version that declares a `Retirement`.
- `internal/versions/v1/v1.go` declares the ADR-0021 dates. No other application file names version 1.

## Acceptance Criteria
- [ ] AC-1: Header formats
  - Given a `Retirement` for 2026-12-01T00:00:00Z and 2027-06-30T23:59:59Z
  - When the code asks for its headers
  - Then `Deprecation` equals `@1796083200` and `Sunset` equals `Wed, 30 Jun 2027 23:59:59 GMT`
- [ ] AC-2: A declared version gets the headers
  - Given a test version that calls `versions.Retire`
  - When the app builds and a client calls that version
  - Then the response carries the declared headers
  - And no other file changes
- [ ] AC-3: Prefix match ends at the version
  - Given v1 calls `versions.Retire`
  - When a client calls `/api/v10/users/1`
  - Then the response carries no v1 header

## Dependencies
- None. REQ-001 depends on this requirement.
