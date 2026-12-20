---
title: "Requirement: REQ-004 - serve guard tests and CI hygiene"
summary: "Tests cover both serve guard branches, the workflow triggers on main only, and the docs match the code."
status: "draft"
version: "0.24.0"
---
# Requirement: REQ-004 - serve guard tests and CI hygiene

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000039-php-laravel-improvement
**Source:** US-004
**Priority:** should-have

## User Story

As a maintainer, I see tests of the serve guard and a `main`-only workflow, so that both stay correct.

## Functional Requirements
- In-process tests cover the serve guard refusal and its loopback branch.
- The workflow triggers on `main` only, and `WorkflowTest` asserts it.
- The latency test puts its figure in the assertion message, not on STDERR.
- README and `docs/test-coverage.md` match the code and the measured coverage.

## Acceptance Criteria
- [ ] AC-1: Serve guard covered
  - Given the coverage report
  - When PHPUnit runs with PCOV
  - Then `ServeCommand` lines show as covered
- [ ] AC-2: Main only
  - Given the workflow file
  - When `WorkflowTest` reads it
  - Then no trigger names `master`
- [ ] AC-3: Quiet latency test
  - Given the suite
  - When PHPUnit runs
  - Then no latency figure appears in the progress output

## Dependencies
- None.
