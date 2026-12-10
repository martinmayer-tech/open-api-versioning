---
title: "Requirement: REQ-003 - version namespace routing"
summary: "Route each controller in namespace Api.Versions.VN under api/vN by convention and share one container-registered IUserService."
status: "draft"
version: "0.5.0"
---
# Requirement: REQ-003 - version namespace routing

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a controller in namespace `Api.Versions.VN`, so that the app serves `/api/vN/` with no edit to any other file.

## Functional Requirements
- `Api.AppSetup` adds API versioning with `UrlSegmentApiVersionReader` and `VersionByNamespaceConvention`.
- The convention gives each controller the version that the `VN` segment of its namespace names.
- Each version controller declares the route template `api/v{version:apiVersion}/users`.
- A version folder `Api/Versions/VN/` holds its own `UsersController` and response record.
- No version namespace references another version namespace.
- A request to an unknown version, such as `/api/v9/users/1`, returns status `404`.
- `Api.AppSetup` registers `SeedUserService` for `IUserService` as a singleton.
- Each version controller receives `IUserService` by constructor injection.
- One `ConfigureTestServices` call that replaces `IUserService` changes the data for every version.

## Acceptance Criteria
- [ ] AC-1: New version namespace mounts itself
  - Given a new controller in namespace `Api.Versions.V3` with the shared route template
  - When the app starts
  - Then the app serves that controller under `/api/v3`
  - And no other file changes
- [ ] AC-2: Unknown version returns 404
  - Given the app holds only `V1` and `V2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One container swap replaces the service for all versions
  - Given a test replaces `IUserService` once with `ConfigureTestServices`
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the fake service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
