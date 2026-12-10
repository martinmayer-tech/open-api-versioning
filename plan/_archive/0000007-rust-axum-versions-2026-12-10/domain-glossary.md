---
title: "Domain Glossary - 0000007-rust-axum-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.7.0"
---
# Domain Glossary - 0000007-rust-axum-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000007-rust-axum-versions
**Version:** 0.7.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version file `vN.rs` serves it under `/api/vN/`. | None | rust-axum-versions |
| Version file | A file `src/versions/vN.rs`. It holds its own handler, response struct, and `Version` type. | Version module | rust-axum-versions |
| ApiVersion | The trait each version file implements. Its `routes()` function returns the version's router. | None | rust-axum-versions |
| File convention | The `build.rs` step that finds each version file by name and lists it in `versions::all()`. | None | rust-axum-versions |
| AppState | The router state that carries one `Arc<dyn UserService>` to every handler. | State | rust-axum-versions |
| UserService | The trait every version handler calls to read users. The binary passes one `SeedUserService`. | None | rust-axum-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | rust-axum-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | rust-axum-versions |
| Service swap | A test passes a fake `UserService` to `app()` to replace the data for every version. | Container swap | rust-axum-versions |
