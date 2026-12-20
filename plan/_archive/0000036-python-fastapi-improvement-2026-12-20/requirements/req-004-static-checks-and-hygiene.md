---
title: "Requirement: REQ-004 - static checks and hygiene"
summary: "ruff and mypy run in CI, the version string has one source, shared fixtures replace copies, and the workflow triggers on main only."
status: "draft"
version: "0.25.0"
---
# Requirement: REQ-004 - static checks and hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I see ruff and mypy in CI, one version string, and shared test helpers, so that the code stays clean.

## Functional Requirements
- `requirements-dev.lock` pins ruff and mypy with hashes. CI runs both, and a failure fails the job.
- The app reads its version from `pyproject.toml` in a source checkout, else from the package metadata (P3 deviation, ADR-0040).
- `conftest.py` files hold the shared `extra_api_path` and free-port helpers.
- The workflow triggers on `main` only.

## Acceptance Criteria
- [ ] AC-1: Static checks pass
  - Given the component
  - When CI runs `ruff check` and `mypy`
  - Then both exit 0
- [ ] AC-2: One version
  - Given the app
  - When a client reads the app version
  - Then it equals the `pyproject.toml` version
- [ ] AC-3: Main only
  - Given the workflow file
  - When `test_supply_chain.py` reads it
  - Then no trigger names `master`

## Dependencies
- None.
