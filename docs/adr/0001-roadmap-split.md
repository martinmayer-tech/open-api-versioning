---
title: "ADR 0001: Roadmap split by language"
summary: "The north star splits into one feature per language prototype, each serving the same two-version users contract."
status: "accepted"
component: "-"
version: "0.1.0"
---
# ADR-0001 - Roadmap split by language

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-09T22:54:33Z

## Context

The north star asks for rapid prototypes in several languages. Each runs major API versions in parallel, by injection and convention, with each version in its own files.

## Decision

- One feature per language prototype, six in total: Python, TypeScript, Go, Java, Rust, and Ruby.
- Python ships first as the walking skeleton, with the CI pattern the others reuse.
- Every prototype serves `GET /v1/users/{id}` and `GET /v2/users/{id}` from one shared service. The v2 shape is a breaking change from v1.
- Each prototype is one component under `src/`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per versioning technique (path, header, media type) | Compares techniques directly | Mixes languages in one feature, larger PRs | The goal names languages and frameworks as the axis |
| One feature holding all prototypes | One PR | No thin slices, slow feedback | Breaks the thin-slice rule |
| Fewer languages (three) | Faster | Less coverage of "various" languages | All six toolchains exist in the build host |

## Consequences

**Positive:**
- Each PR stays small and compares one approach.
- The shared contract makes the prototypes comparable.

**Negative:**
- Six CI jobs to maintain.

**Risks:**
- A framework may lack native version routing. The feature then uses a convention-based loader.

## Revision

2026-12-09T22:55:16Z: the human named NestJS, Go, ASP.NET, and Laravel. The roadmap now holds seven rows: Python FastAPI, TypeScript NestJS, Go, PHP Laravel, ASP.NET Core, Java Spring Boot, and Rust axum. The roadmap drops Ruby Sinatra and Fastify. The build host cannot download the .NET SDK, so the ASP.NET feature may need a network change.
