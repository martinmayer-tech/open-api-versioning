---
title: "Requirement: REQ-002 - retirement by convention"
summary: "A version package declares RETIREMENT, and the app adds the retirement headers to that version with no other edit."
status: "draft"
version: "0.8.0"
---
# Requirement: REQ-002 - retirement by convention

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-python-fastapi-sunset
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I add a `RETIREMENT` value to a version package, so that its responses carry the headers with no other edit.

## Functional Requirements
- `app.core.lifecycle.Retirement` holds a deprecation time and a sunset time, both in UTC.
- `Retirement.headers()` returns `Deprecation` as `@` plus whole epoch seconds, as RFC 9745 sets.
- `Retirement.headers()` returns `Sunset` as an IMF-fixdate in GMT, as RFC 8594 sets.
- `create_app()` reads an optional `RETIREMENT` from each version package it finds.
- One HTTP middleware adds the headers to each response whose path starts with `/api/vN/` for a version with `RETIREMENT`.
- `app/api/v1/__init__.py` declares the ADR-0021 dates. No other file names version 1.

## Acceptance Criteria
- [ ] AC-1: Header formats
  - Given a `Retirement` for 2026-12-01T00:00:00Z and 2027-06-30T23:59:59Z
  - When the code asks for its headers
  - Then `Deprecation` equals `@1796083200` and `Sunset` equals `Wed, 30 Jun 2027 23:59:59 GMT`
- [ ] AC-2: A declared version gets the headers
  - Given a test version package that exports `RETIREMENT`
  - When the app builds from the found versions and a client calls that version
  - Then the response carries the declared headers
  - And no other file changes
- [ ] AC-3: Prefix match ends at the version
  - Given v1 declares `RETIREMENT`
  - When a client calls a path such as `/api/v10/users/1` or `/api/v1x/users/1`
  - Then the response carries no v1 header

## Dependencies
- None. REQ-001 depends on this requirement.
