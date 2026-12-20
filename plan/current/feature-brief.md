---
title: "Feature Brief - NestJS code improvement"
summary: "Resolve each finding of backlog entry 0000045 for the NestJS prototype under ADR-0038."
status: "approved"
version: "0.26.0"
---
# Feature Brief - NestJS code improvement

**Feature ID:** 0000037-typescript-nestjs-improvement

## Business Goal

The NestJS prototype ranks second for version separation. The review found no Host allowlist, a loader that crashes on an empty version folder, and an unchecked `PORT`. This row closes all 10 findings of entry 0000045 under ADR-0038, test-first. It also brings the loader up to the loud-failure rule that ADR-0040 set for FastAPI.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Host allowlist | As a maintainer, I see the app refuse a foreign or doubled `Host` with a JSON 400 that keeps its headers, so that a rebinding page cannot read the API | must-have | 1 |
| Loud version loading | As a maintainer, I see start-up fail and name a misnamed or broken version folder, so that no version vanishes or crashes without a clear cause | must-have | 1 |
| Checked start-up | As a maintainer, I see a bad `PORT` stop start-up with a clear message, so that the app never binds a random port | must-have | 1 |
| Toolchain and hygiene | As a maintainer, I see one Node major, `main`-only CI, stricter compiler checks, and distinct controller names, so that the code stays clean | should-have | 1 |

## Pulled-in backlog entry 0000045

| Finding | Severity | Decision |
|---------|----------|----------|
| TS-01 no Host allowlist | medium | Fix: answer 400 to any host but the loopback names, and to two `Host` headers |
| TS-02 `PORT` unchecked | low | Fix: parse 1 to 65535 or stop with a message. `bootstrap()` sets exit code 1 on failure |
| TS-03 empty `vN` folder crashes start-up | low | Fix: start-up fails with an error that names the folder, as ADR-0040 does for FastAPI |
| TS-04 `engines.node` allows 22 | low | Fix: `>=24 <25`, the major CI pins |
| TS-05 `master` trigger | low | Fix: `main` only (ADR-0038) |
| TS-06 dead `id == null` check | low | Fix: remove it |
| TS-07 untaken `req.url` fallback | info | Fix: a unit test of the middleware covers each branch |
| TS-08 `main.ts` untested | info | Fix: move the address logic into a tested module |
| TS-09 dev-only advisories | info | Fix if an override clears them with tests green, else accept in the row ADR |
| TS-10 two `UsersController` classes | info | Fix: `UsersV1Controller` and `UsersV2Controller` |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| typescript-nestjs-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | typescript-nestjs-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | typescript-nestjs-versions | REST | `docs/interface-contract.md`, plus the host 400 |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript 7 |
| Runtime | Node 24 |
| Framework | NestJS 12 on Express |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | Jest with supertest |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: start-up loads `v1` and `v2` and refuses any other folder under `src/versions`.
3. Error path: a foreign host gets a JSON 400. A bad `PORT` stops start-up with exit code 1.
4. Cross-session continuity: no state. Each fix commits with its test.
