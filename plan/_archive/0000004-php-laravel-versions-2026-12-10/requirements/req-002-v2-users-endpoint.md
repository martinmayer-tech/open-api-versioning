---
title: "Requirement: REQ-002 - v2 users endpoint"
summary: "Serve a user by id in the v2 shape at /api/v2/users/{id}."
status: "draft"
version: "0.4.0"
---
# Requirement: REQ-002 - v2 users endpoint

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-php-laravel-versions
**Source:** US-002
**Priority:** must-have

## User Story

As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`.

## Functional Requirements
- `GET /api/v2/users/{id}` returns status `200` for a seeded user.
- The 200 body holds exactly three fields: `id` (integer), `givenName` (string) and `familyName` (string).
- The seed holds user `1` (`Ada Lovelace`) and user `2` (`Alan Turing`).
- An unknown `id` returns status `404` with body `{"error": {"code": "USER_NOT_FOUND", "message": "<human text>"}}`.
- `App\Users\UserNotFound` renders the 404 body.
- The `message` value holds readable text that names the missing `id`.
- `app/Versions/V2/routes.php` declares `GET /users/{id}`, which the provider serves under `/api/v2/`.
- `App\Versions\V2\UserController` reads users only through the `App\Users\UserService` that the container injects.
- No file in `app/Versions/V2/` references another version folder.

## Acceptance Criteria
- [ ] AC-1: Known user in v2 shape
  - Given the app holds the seed users
  - When a client sends `GET /api/v2/users/1`
  - Then the response status is `200` and the body equals `{"id": 1, "givenName": "Ada", "familyName": "Lovelace"}`
  - And the body holds no other field
- [ ] AC-2: Unknown user returns error body
  - Given the app holds no user with `id` `999`
  - When a client sends `GET /api/v2/users/999`
  - Then the response status is `404`
  - And `error.code` equals `USER_NOT_FOUND` and `error.message` holds non-empty text
- [ ] AC-3: Non-integer id rejected
  - Given the app runs
  - When a client sends `GET /api/v2/users/abc`
  - Then the response status is `400`

## Dependencies
- REQ-003 (the provider loads the V2 routes, and the container supplies the shared `UserService`).

## Input Validation

- [ ] Input source: the `{id}` path parameter of the request URL
- [ ] Allowed character pattern: digits only, which `App\Users\UserId::parse` enforces
- [ ] Maximum length: not set, `UserId::parse` rejects values that hold a non-digit
- [ ] Failure behaviour: a non-integer value returns `400` and the handler does not run
- [ ] Logging policy: the app logs no request data
