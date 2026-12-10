---
title: "Requirement: REQ-003 - version module loading"
summary: "Load each v[0-9]+ folder under src/versions by convention and share one injected UserService."
status: "draft"
version: "0.1.0"
---
# Requirement: REQ-003 - version module loading

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a folder named `vN` under `src/versions/`, so that the app serves `/api/vN/` with no edit to any other file.

## Functional Requirements
- `src/versions/load-version-modules.ts` lists the folders under `src/versions/` whose name matches `^v[0-9]+$`.
- The loader imports the `version.module` file of each matching folder.
- The loader returns the exported `VersionModule` class of each folder.
- `AppModule.register()` imports the modules that the loader returns.
- The app sets the global prefix `api` and enables NestJS URI versioning.
- A version folder holds its own module and controller.
- Each controller declares `@Controller({ path: 'users', version: 'N' })`.
- A version folder imports only from the core users module.
- No version folder imports another version folder.
- A request to an unmounted version, such as `/api/v9/users/1`, returns status `404`.
- `src/users/users-core.module.ts` provides one `UserService` and exports it to every version.
- One `overrideProvider(UserService)` call in `Test.createTestingModule(...)` replaces the service for every version.

## Acceptance Criteria
- [ ] AC-1: New version folder mounts itself
  - Given a new folder `src/versions/v3/` with a `version.module` file that exports `VersionModule`
  - When the app builds through `AppModule.register()`
  - Then the app serves that module under `/api/v3`
  - And no other file changes
- [ ] AC-2: Unknown version returns 404
  - Given the app mounts only `v1` and `v2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One override replaces the service for all versions
  - Given a test sets one `overrideProvider(UserService)` call in `Test.createTestingModule(...)`
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the replacement service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
