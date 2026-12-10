---
title: "Requirement: REQ-003 - version file discovery"
summary: "Find each src/versions/vN.rs file at build time, nest its router under /api/vN, and share one UserService as router state."
status: "draft"
version: "0.7.0"
---
# Requirement: REQ-003 - version file discovery

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a file `src/versions/vN.rs` with an `ApiVersion` type, so that the app serves `/api/vN/` with no other edit.

## Functional Requirements
- `build.rs` lists the files in `src/versions/` whose names match `v[1-9][0-9]*.rs`. It skips every other file.
- `build.rs` writes one module declaration per file and a `versions::all()` list of version number and router, in version order.
- Each version file holds a `pub struct Version` that implements the `ApiVersion` trait.
- `app()` nests each router under `/api/vN`.
- No version module references another version module.
- A request to an unknown version, such as `/api/v9/users/1`, returns status `404`.
- `AppState` holds one `Arc<dyn UserService>`. The binary builds it from `SeedUserService`.
- Each version handler reads the service from `AppState`.
- One fake `UserService` passed to `app()` changes the data for every version.

## Acceptance Criteria
- [ ] AC-1: New version file mounts itself
  - Given a type that implements `ApiVersion` for version 3
  - And a version directory that holds `v1.rs`, `v2.rs`, and `v3.rs` beside badly named files
  - When the discovery rule runs and the app builds with the found versions
  - Then the rule returns versions 1, 2, and 3, and the app serves the v3 router under `/api/v3`
- [ ] AC-2: Unknown version returns 404
  - Given the app holds only `v1` and `v2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One service swap replaces the data for all versions
  - Given a test passes one fake `UserService` to `app()`
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the fake service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
