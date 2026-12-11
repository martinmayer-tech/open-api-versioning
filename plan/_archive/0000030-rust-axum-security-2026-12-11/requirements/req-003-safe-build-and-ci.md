---
title: "Requirement: REQ-003 - safe build and CI"
summary: "Discovery accepts regular files only and warns on a misnamed version file. CI runs on a pinned image every week and saves its cache on main only."
status: "draft"
version: "0.21.0"
---
# Requirement: REQ-003 - safe build and CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-rust-axum-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I get a strict version discovery and a pinned weekly CI run, so that the build and the scan stay trustworthy.

## Functional Requirements
- `discover` fails on a symlink or a folder named `vN.rs` (S-007).
- `misnamed` lists each `v*.rs` or `V*.rs` name that fails the version rule, and `build.rs` prints a `cargo::warning` for each (S-008).
- Both jobs run on `ubuntu-26.04`. The checkout comment names `v4.4.0`. `cancel-in-progress` is false on `main`. The cache saves on `main` only (S-011).
- A weekly `schedule:` runs the workflow, so the scan sees new advisories (S-012).

## Acceptance Criteria
- [ ] AC-1: Regular files only
  - Given a versions folder with a symlink `v3.rs` or a folder `v5.rs`
  - When `discover` reads it
  - Then it returns an error that names the entry
- [ ] AC-2: Misnamed files
  - Given the names `v01.rs`, `V2.rs`, `v1.0.rs`, and `v99999999999.rs` beside `v1.rs`
  - When `misnamed` reads the folder
  - Then it lists the 4 misnamed names and not `v1.rs`
- [ ] AC-3: Pinned workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04` twice, the weekly schedule, the scan, the `main` guard, the cache rule, and the `v4.4.0` comment

## Dependencies
- None.
