---
title: "Requirement: REQ-003 - locked, audited build"
summary: "CI installs hashed, split locks on a pinned runner, scans them for known vulnerabilities, and never cancels a run on main."
status: "draft"
version: "0.15.0"
---
# Requirement: REQ-003 - locked, audited build

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I install only hashed, audited packages in CI, so that a changed package fails the build.

## Functional Requirements
- `requirements.lock` lists the runtime packages only, each with a `--hash` (S-002, S-004).
- `requirements-dev.lock` lists the runtime and test packages, each with a `--hash`.
- CI and `baselineCommand` install `requirements-dev.lock` with `--require-hashes` and run no editable install.
- The workflow runs on `ubuntu-24.04` and fails unless `python3` reports 3.12 (S-005).
- A `scan` job runs OSV-Scanner on both locks (S-006, ADR-0020).
- A concurrency group cancels a superseded run, except on `main` (S-006, ADR-0029).
- The checkout comment names `v4.4.0` (ADR-0029).

## Acceptance Criteria
- [ ] AC-1: Hashed, split locks
  - Given the two lock files
  - When a test reads them
  - Then every package line carries a hash, and `requirements.lock` names no test package
- [ ] AC-2: Hardened workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-24.04`, `--require-hashes`, a 3.12 check, the scan job, and the `main` guard on cancellation
- [ ] AC-3: Hashed install works
  - Given a fresh virtual environment
  - When the suite command installs `requirements-dev.lock` with `--require-hashes`
  - Then the install and the tests pass

## Dependencies
- None.
