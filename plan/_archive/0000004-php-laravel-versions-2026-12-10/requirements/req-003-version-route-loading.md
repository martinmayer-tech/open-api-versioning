---
title: "Requirement: REQ-003 - version route loading"
summary: "Load each app/Versions/VN/routes.php under api/vN by folder convention and share one container-bound UserService."
status: "draft"
version: "0.4.0"
---
# Requirement: REQ-003 - version route loading

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a folder named `VN` under `app/Versions/`, so that the app serves `/api/vN/` with no edit to any other file.

## Functional Requirements
- `App\Providers\VersionServiceProvider` lists the folders under `app/Versions/` whose name matches `^V[0-9]+$` and that hold a `routes.php` file.
- The provider loads each `routes.php` inside `Route::prefix('api/vN')`, where `N` comes from the folder name.
- A version folder holds its own `routes.php` and `UserController`.
- No version folder references another version folder.
- A request to an unloaded version, such as `/api/v9/users/1`, returns status `404`.
- `App\Providers\AppServiceProvider` binds the `App\Users\UserService` interface to `App\Users\SeedUserService` as a singleton.
- Each version controller receives `UserService` from the container by method injection.
- One `$this->app->instance(UserService::class, $fake)` call in a test replaces the service for every version.

## Acceptance Criteria
- [ ] AC-1: New version folder mounts itself
  - Given a new folder `app/Versions/V3/` with a `routes.php` file
  - When the app boots
  - Then the app serves the routes of that file under `/api/v3`
  - And no other file changes
- [ ] AC-2: Unknown version returns 404
  - Given the app loads only `V1` and `V2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One container swap replaces the service for all versions
  - Given a test calls `$this->app->instance(UserService::class, $fake)` once
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the fake service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
