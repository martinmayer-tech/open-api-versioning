---
title: "ADR 0006: NestJS version modules loaded by folder convention"
summary: "The NestJS app loads each src/versions/vN module by folder name, routes it with URI versioning, and injects one UserService from a core module."
status: "accepted"
component: "typescript-nestjs-versions"
version: "0.1.0"
---
# ADR-0006 - NestJS version modules loaded by folder convention

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-typescript-nestjs-versions
**Component:** typescript-nestjs-versions
**Decided by:** agent
**Date:** 2026-12-10T04:36:13Z

## Context

The north star asks for parallel major versions joined by injection and convention. NestJS needs each module in an `imports` list, which usually means a central edit per version.

## Decision

- Stack: TypeScript, NestJS 12 on Express, Jest 30 with `@swc/jest`, and `supertest`. SWC emits the decorator metadata that Nest DI reads.
- `loadVersionModules()` reads `src/versions/`, keeps folders that match `^v[0-9]+$`, and imports each `version.module`. `AppModule.register()` returns a dynamic module with those imports.
- `main.ts` sets the global prefix `api` and URI versioning. Each controller declares `version: 'N'`.
- `UsersCoreModule` provides and exports `UserService`. Version modules import it, never each other.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Static `imports` list in `AppModule` | Nest idiom, no file system read | Each version edits a central file | Breaks the convention goal |
| `RouterModule` paths per version | Explicit routes | Still a central list | Same as above |
| Vitest with SWC plugin | Fast | Extra plugin to align with Nest | Jest is the Nest default |

## Affected Components

| Component | Impact |
|-----------|--------|
| typescript-nestjs-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version needs one new folder and no other edit.

**Negative:**
- The loader reads the file system at start-up, so a bundler that drops the folders breaks discovery.

**Risks:**
- A stray `vN` folder becomes a live version. The `VersionModule` export check limits this.

## Revision

2026-12-10T04:38:44Z: NestJS 12 ships as ESM only. Jest runs CommonJS, so `jest.config.js` lets `@swc/jest` compile `@nestjs` packages through `transformIgnorePatterns`. The built app runs on Node 22, which can `require()` ESM. TypeScript 7.0.2 supports `experimentalDecorators` and `emitDecoratorMetadata`, so no fallback applies. The error filter types the Express response by shape, because `@types/express` is not an approved dependency.
