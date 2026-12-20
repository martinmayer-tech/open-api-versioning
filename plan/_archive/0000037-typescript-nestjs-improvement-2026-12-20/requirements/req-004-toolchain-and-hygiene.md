---
title: "Requirement: REQ-004 - toolchain and hygiene"
summary: "One Node major, main-only CI, stricter compiler flags, distinct controller names, and no dead code."
status: "draft"
version: "0.26.0"
---
# Requirement: REQ-004 - toolchain and hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I see one Node major, `main`-only CI, stricter compiler checks, and distinct controller names, so that the code stays clean.

## Functional Requirements
- `engines.node` reads `>=24 <25`, the major CI checks.
- The workflow triggers on `main` only.
- `tsconfig.json` turns on `noUnusedLocals`, `noUnusedParameters`, and `noImplicitReturns`, and `tsc --noEmit` passes.
- The controllers are `UsersV1Controller` and `UsersV2Controller`. The pipe drops its dead `id == null` check.
- An npm `overrides` entry lifts the dev-only minimatch if the tests stay green. Otherwise ADR-0041 accepts TS-09.

## Acceptance Criteria
- [ ] AC-1: Static checks pass
  - Given the component
  - When CI runs `tsc --noEmit` with the stricter flags
  - Then it reports no error
- [ ] AC-2: One Node major
  - Given `package.json`
  - When a test reads `engines.node`
  - Then it equals `>=24 <25`
- [ ] AC-3: Main only
  - Given the workflow
  - When a test reads its triggers
  - Then they name `main` only

## Dependencies
- None.
