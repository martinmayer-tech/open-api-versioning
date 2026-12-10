---
title: "Requirement: REQ-003 - version discovery"
summary: "Mount each v[0-9]+ package under app.api by convention and share one injected UserService."
status: "draft"
version: "0.1.0"
---
# Requirement: REQ-003 - version discovery

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a package named `vN` under `app/api/`, so that the app serves `/api/vN/` with no edit to any other file.

## Functional Requirements
- The app factory scans the package `app.api` for subpackages whose name matches `v[0-9]+`.
- The factory imports each matching subpackage and reads its module-level `router` (a FastAPI `APIRouter`).
- The factory mounts each `router` under the prefix `/api/{name}`, where `{name}` is the package name.
- Adding a `vN` package needs no edit to any other file.
- A request to an unmounted version, such as `/api/v9/users/1`, returns status `404`.
- No version package imports another version package.
- One shared `UserService` reaches every version through a FastAPI `Depends` provider.
- One `app.dependency_overrides` entry for that provider replaces the service for every version.

## Acceptance Criteria
- [ ] AC-1: New version package mounts itself
  - Given a new package `app/api/v3/` that defines a module-level `router`
  - When the app factory builds the app
  - Then the app serves that router under `/api/v3`
  - And no other file changes
- [ ] AC-2: Unknown version returns 404
  - Given the app mounts only `v1` and `v2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One override replaces the service for all versions
  - Given a test sets one `app.dependency_overrides` entry for the `UserService` provider
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the replacement service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
