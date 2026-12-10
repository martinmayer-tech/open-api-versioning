---
title: "Scope - 0000007-rust-axum-versions"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "draft"
version: "0.7.0"
---
# Scope - 0000007-rust-axum-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Wave:** 1
**Version:** 0.7.0

## In Scope

- `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`, each loaded under `/api/vN/`.
- Version modules found by `build.rs` from the file names `src/versions/vN.rs`, each with an `ApiVersion` type.
- One `UserService` value that `AppState` carries to each handler.
- A GitHub Actions job that runs `cargo fmt`, `cargo clippy`, the tests with a coverage gate, and a vulnerability scan.

## Out of Scope

- Authentication and rate limiting (ADR-0004).
- Write endpoints, persistence, and pagination.
- Header or media-type versioning.
- An OpenAPI UI.
- Version aliases. axum matches the literal segment, so `/api/v01` returns 404.

## Deferred

- `Deprecation` and `Sunset` response headers. Backlog 0000008 tracks them. They block nothing.
