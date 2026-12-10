---
title: "Discovery - 0000007-rust-axum-versions"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000007-rust-axum-versions

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000006-java-spring-versions-2026-12-10` |
| Git pre-flight | `feat/0000007-rust-axum-versions starts at origin/main (PR #7) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.6.0`
- Prior features: `0000006-java-spring-versions` (2026-12-10) shipped the last row.
- Constraining ADRs: ADR-0001 (one feature per language, shared users contract), ADR-0004 (no auth or rate limiting in local prototypes).
- Component map: `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, `php-laravel-versions`, `dotnet-aspnet-versions`, and `java-spring-versions`. Each owns its own in-memory seed.
- Rust toolchain: the host had Rust 1.97.0. P0 ran `rustup update stable` and now has Rust 1.100.1, the current stable release. crates.io is reachable.
- Latest stable on crates.io: axum 0.8.9, tokio 1.54.1, serde 1.0.230, serde_json 1.0.157, and tower 0.5.3.
- axum has no built-in API versioning. A router per version nests under `/api/vN`, and one shared state value carries the service.
- Rust has no runtime reflection. A build script can list `src/versions/vN.rs` files and generate the module declarations and the version list.
- Spike: a build script found `v1.rs` and `v2.rs` and generated a registry. Each file holds a `Version` type that implements an `ApiVersion` trait. `/api/v1` and `/api/v2` served their shapes.
- Spike: `/api/v3`, `/api/v01`, and `/api/V1` return 404 from the fallback. axum matches the literal segment, so no version alias exists.
- Spike: `Path<u32>` rejects `abc` with a plain text 400. The contract needs a JSON error body, so the handler must parse the raw segment itself.
- Spike: `serde_json::json!` sorts keys. Typed response structs keep the contract field order.
- Open backlog: 0000008 (sunset headers). It stays open for a later row.
- Baseline: 178 tests passed, 0 failed, in a clean clone.
