---
title: "ADR 0018: Rust axum versions found by a build script"
summary: "A build script lists each src/versions/vN.rs file, and the app nests each version's router under /api/vN."
status: "accepted"
component: "rust-axum-versions"
version: "0.7.0"
---
# ADR-0018 - Rust axum versions found by a build script

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-rust-axum-versions
**Component:** rust-axum-versions
**Decided by:** agent
**Date:** 2026-12-10T14:22:49Z

## Context

The north star asks each prototype to join versions by injection and convention. Each version lives in its own files. axum has no built-in API versioning. Rust has no runtime reflection, so a version module cannot register itself at run time.

## Decision

- Each version lives in `src/versions/vN.rs`. The file holds its handler, its response struct, and a `pub struct Version` that implements the `ApiVersion` trait.
- `build.rs` lists the files whose names match `v[1-9][0-9]*.rs`. It generates one `#[path]` module declaration per file and a `versions::all()` list in version order.
- `app()` nests each version's router under `/api/vN`. A fallback returns 404 with an empty body for any other path.
- One `AppState` value carries an `Arc<dyn UserService>` to every handler as axum state.
- A new version needs one new file and no other edit.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Hand-written list in `versions/mod.rs` | No build script | Each new version edits a shared file | Breaks the north star's convention rule |
| `inventory` crate for link-time registration | No generated code | Each file still needs a `mod` line, and it adds a dependency | Still edits a shared file |
| A macro that scans the folder | Runs in the compiler | Needs a proc-macro crate | More code than a build script |
| Committed generated file, as in the Go prototype | The generated code is visible in review | Needs a separate generate step and a CI drift check | Cargo already runs `build.rs` on every build |

## Affected Components

| Component | Impact |
|-----------|--------|
| rust-axum-versions | Owns `build.rs`, `ApiVersion`, and the version files |

## Consequences

**Positive:**
- A version is one file. `/api/v01` and `/api/V1` return 404, because axum matches the literal segment.

**Negative:**
- The version list lives in `OUT_DIR`, so a reader sees it only in the build output.

**Risks:**
- `build.rs` skips a badly named file with no message. A test checks the rule against good and bad names.

## Related ADRs

- ADR-0001 - related-to
- ADR-0015 - related-to
