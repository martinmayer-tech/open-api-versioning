---
title: "Requirement: REQ-001 - v1 retirement headers"
summary: "Every v1 response carries the Deprecation and Sunset headers from ADR-0021."
status: "draft"
version: "0.12.0"
---
# Requirement: REQ-001 - v1 retirement headers

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-dotnet-aspnet-sunset
**Source:** US-001
**Priority:** must-have

## User Story

As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates.

## Functional Requirements
- Every response under `/api/v1/` carries `Deprecation: @1796083200`.
- Every response under `/api/v1/` carries `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.
- The headers appear on 200, 404, and 400 responses alike.
- Responses under `/api/v1.0/`, the alias that routing reads as version 1, carry both headers too.
- Responses under `/api/v2/` and unknown versions carry neither header.
- The v1 body shapes and status codes stay unchanged.

## Acceptance Criteria
- [ ] AC-1: Known user carries both headers
  - Given the app holds the seed users
  - When a client sends `GET /api/v1/users/1`
  - Then the status is `200` and the body equals `{"id": 1, "name": "Ada Lovelace"}`
  - And both headers hold the ADR-0021 values
- [ ] AC-2: Error responses carry both headers
  - Given the app runs
  - When a client sends `GET /api/v1/users/999` and `GET /api/v1/users/abc`
  - Then the statuses are `404` and `400`, and both responses carry both headers
- [ ] AC-3: Other versions carry neither header
  - Given the app runs
  - When a client sends `GET /api/v2/users/1` and `GET /api/v9/users/1`
  - Then neither response carries `Deprecation` or `Sunset`

## Dependencies
- REQ-002 (the header step reads v1's `VersionRetirement`).
