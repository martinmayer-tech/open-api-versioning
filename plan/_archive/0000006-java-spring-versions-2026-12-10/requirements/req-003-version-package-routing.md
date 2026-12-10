---
title: "Requirement: REQ-003 - version package routing"
summary: "Route each controller in package apiversions.versions.vN under api/vN by convention and share one Spring-managed UserService."
status: "draft"
version: "0.6.0"
---
# Requirement: REQ-003 - version package routing

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-java-spring-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a controller in package `apiversions.versions.vN`, so that the app serves `/api/vN/` with no edit to any other file.

## Functional Requirements
- `application.properties` turns on Spring API versioning from path segment 1.
- `VersionedHandlerMapping` reads `vN` from the package of each controller under `apiversions.versions`.
- It prefixes `/api/v{version}` to each mapping, sets version N, and registers N as a supported version.
- A version package holds its own `UsersController` and response record.
- No version package references another version package.
- A request to an unknown version, such as `/api/v9/users/1`, returns status `404`.
- Spring creates one `SeedUserService` bean for `UserService`.
- Each version controller receives `UserService` by constructor injection.
- One test bean that replaces `UserService` changes the data for every version.

## Acceptance Criteria
- [ ] AC-1: New version package mounts itself
  - Given a new controller in a package that ends in `versions.v3`
  - When the app starts with that controller
  - Then the app serves that controller under `/api/v3`
  - And no other file changes
- [ ] AC-2: Unknown version returns 404
  - Given the app holds only `v1` and `v2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One bean swap replaces the service for all versions
  - Given a test replaces the `UserService` bean once
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the fake service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
