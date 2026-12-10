---
title: "Requirement: REQ-002 - v2 users endpoint"
summary: "Serve a user by id in the v2 shape at /api/v2/users/{id}."
status: "draft"
version: "0.5.0"
---
# Requirement: REQ-002 - v2 users endpoint

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-dotnet-aspnet-versions
**Source:** US-002
**Priority:** must-have

## User Story

As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`.

## Functional Requirements
- `GET /api/v2/users/{id}` returns status `200` for a seeded user.
- The 200 body holds exactly three fields: `id` (integer), `givenName` (string) and `familyName` (string).
- The seed holds user `1` (`Ada Lovelace`) and user `2` (`Alan Turing`).
- An unknown `id` returns status `404` with body `{"error": {"code": "USER_NOT_FOUND", "message": "<human text>"}}`.
- `Api.Users.ErrorBody` builds the 404 body.
- The `message` value holds readable text that names the missing `id`.
- `Api.Versions.V2.UsersController` declares `GET api/v{version:apiVersion}/users/{id}`. The namespace convention gives it version 2.
- `Api.Versions.V2.UsersController` reads users only through the `Api.Users.IUserService` that the container injects.
- No file in `Api/Versions/V2/` references another version namespace.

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
- REQ-003 (the namespace convention versions the V2 controller, and the container supplies the shared `IUserService`).

## Input Validation

- [ ] Input source: the `{id}` path parameter of the request URL
- [ ] Allowed character pattern: digits only, which `Api.Users.UserId.TryParse` enforces
- [ ] Maximum length: 9 digits, so every accepted value fits an `int`
- [ ] Failure behaviour: a non-integer value returns `400` and the handler does not run
- [ ] Logging policy: the app logs no request data
