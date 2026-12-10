---
title: "Requirement: REQ-003 - version self-registration"
summary: "Each vN package registers itself in init(), go generate lists the packages, and app.New passes one users.Service to every version."
status: "draft"
version: "0.3.0"
---
# Requirement: REQ-003 - version self-registration

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-go-versions
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I add a `vN` package and run `go generate`, so that the app serves `/api/vN/` with no hand edit elsewhere.

## Functional Requirements
- `internal/versions` holds a registry. `versions.Register(name, factory)` stores a `Factory` under a name such as `v1`.
- `Register` panics on a name that does not match `^v[0-9]+$`, and on a name it already holds.
- A `Factory` takes a `users.Service` and returns an `http.Handler` for the routes of one version.
- Each `internal/versions/vN` package calls `versions.Register` in its `init()` function.
- `tools/genversions` lists the folders under `internal/versions/` whose name matches `^v[0-9]+$`.
- `tools/genversions` writes `internal/versions/all/all_gen.go` with one blank import per folder, in name order.
- A test fails when `all_gen.go` differs from the output that `tools/genversions` writes for the current folders.
- `app.New(svc users.Service)` mounts each registered handler under `/api/vN/` on one `http.ServeMux`.
- No version package imports another version package.
- A request to an unmounted version, such as `/api/v9/users/1`, returns status `404`.
- One `users.Service` value passed to `app.New` serves every version.

## Acceptance Criteria
- [ ] AC-1: New version package mounts itself
  - Given a registry entry `v3` with a factory, as a new `internal/versions/v3` package adds in `init()`
  - When `app.New` builds the handler
  - Then the app serves that factory's routes under `/api/v3/`
  - And `tools/genversions` adds the `v3` import with no hand edit to other files
- [ ] AC-2: Unknown version returns 404
  - Given the app mounts only `v1` and `v2`
  - When a client sends `GET /api/v9/users/1`
  - Then the response status is `404`
- [ ] AC-3: One fake service serves all versions
  - Given a test passes one fake `users.Service` to `app.New`
  - When a client calls `/api/v1/users/1` and `/api/v2/users/1`
  - Then both responses use data from the fake service

## Dependencies
- None. REQ-001 and REQ-002 depend on this requirement.
