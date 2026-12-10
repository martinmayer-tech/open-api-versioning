---
title: "ADR 0028: axum retirement headers from a version constant and a router middleware"
summary: "An axum version file sets RETIREMENT on its Version type. One middleware around the router adds the Deprecation and Sunset headers to each response under that version's path."
status: "accepted"
component: "rust-axum-versions"
version: "0.14.0"
---
# ADR-0028 - axum retirement headers from a version constant and a router middleware

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000016-rust-axum-sunset
**Component:** rust-axum-versions
**Decided by:** agent
**Date:** 2026-12-10T20:12:41Z

## Context

ADR-0021 sets the header values for every prototype. `build.rs` finds each `src/versions/vN.rs` file and nests its router under `/api/vN` (ADR-0018). The router serves no alias of a version path. Its fallback writes 404, and each method router writes 405. The Rust standard library has no HTTP date formatter.

## Decision

- `Retirement` holds both times as Unix seconds. Its `const fn new` refuses a sunset that does not follow the deprecation, so a bad declaration fails the build.
- `ApiVersion` gains `const RETIREMENT: Option<Retirement> = None`. A version file sets it on its `Version` type. `build.rs` writes `retirements()`, which lists each version's constant.
- `with_retirements` wraps the whole router in one `axum::middleware::from_fn` layer. If the raw path starts with `/api/vN/` for a retiring N, the layer adds both headers after the inner router answers.
- The `Sunset` value comes from `httpdate::fmt_http_date`. `httpdate` 1.0.3 already sits in `Cargo.lock` through `hyper`, so the lock gains no crate.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A layer on each nested version router | Lives beside the version | Misses the outer fallback for an unmapped v1 path | ADR-0021 puts the headers on every v1 response |
| Format the HTTP date by hand | No direct dependency | Adds calendar code to test and maintain | A maintained crate already in the lock does it |
| A `retirement.rs` file per version folder | Mirrors ADR-0025 | Versions are single files, so a second file breaks the one-file convention | Breaks ADR-0018 |

## Affected Components

| Component | Impact |
|-----------|--------|
| rust-axum-versions | Adds `Retirement`, the `RETIREMENT` constant, `retirements()`, the middleware, and the direct `httpdate` dependency |

## Consequences

**Positive:**
- Every response under a v1 path carries the headers, error responses included.
- A sunset that does not follow its deprecation fails at compile time.

**Negative:**
- The middleware compares the path of every request with each retiring prefix.
- The app still serves v1 after the sunset time. No code enforces the sunset.
- `Cargo.toml` names one more crate.

**Risks:**
- A prefix without its slash would give `/api/v10/` the v1 headers. The prefix keeps the slash, and a test checks `/api/v10/`.

## Related ADRs

- ADR-0018 - related-to
- ADR-0020 - related-to
- ADR-0021 - related-to
