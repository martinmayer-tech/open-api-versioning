---
title: "Requirement: REQ-002 - scriptless, pinned build"
summary: "npm ci runs no package script, and CI runs on a pinned image with a Node version check and a main-safe concurrency group."
status: "draft"
version: "0.16.0"
---
# Requirement: REQ-002 - scriptless, pinned build

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000025-typescript-nestjs-security
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I install with no package scripts on a pinned runner, so that CI stays reproducible.

## Functional Requirements
- `.npmrc` in the component sets `ignore-scripts=true` (S-005).
- The workflow runs on `ubuntu-26.04` and fails unless `node` reports major version 24 (S-004).
- A concurrency group cancels a superseded run, except on `main` (S-004, ADR-0029).
- The `npm audit --omit=dev --audit-level=high` step stays (S-002).
- The checkout comment names `v4.4.0` (ADR-0029).

## Acceptance Criteria
- [ ] AC-1: Scripts off
  - Given `.npmrc`
  - When a developer runs `npm ci` in a fresh copy
  - Then no install script runs, and the tests pass
- [ ] AC-2: Hardened workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04`, a Node 24 check, the audit step, and the `main` guard on cancellation
- [ ] AC-3: Exact action pins
  - Given the workflow file
  - When a test reads each `uses:` line
  - Then each pins a full SHA with an exact release comment

## Dependencies
- None.
