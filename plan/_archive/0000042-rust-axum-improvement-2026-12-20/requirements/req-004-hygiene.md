---
title: "Requirement: REQ-004 - hygiene"
summary: "CI runs on main only, `serde_json` is a test dependency, and the docs match the build."
status: "draft"
version: "0.30.0"
---
# Requirement: REQ-004 - hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-rust-axum-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I read current docs, a test-only `serde_json`, and `main`-only CI.

## Functional Requirements
- The workflow triggers on `main` only.
- `serde_json` moves to `[dev-dependencies]`.
- The coverage docs quote the measured coverage and test count, and a comment ties the path rejection message to the single-segment routes.

## Acceptance Criteria
- [ ] AC-1: Main only
  - Given the workflow
  - When a test reads its triggers
  - Then they name `main` only
- [ ] AC-2: Test-only serde_json
  - Given `Cargo.toml`
  - When a test reads its dependency tables
  - Then `serde_json` sits under `[dev-dependencies]` only

## Dependencies
- None.
