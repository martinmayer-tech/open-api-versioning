---
title: "Requirement: REQ-001 - patched dependencies"
summary: "The lock file holds symfony and guzzle releases with no published advisory."
status: "draft"
version: "0.24.0"
---
# Requirement: REQ-001 - patched dependencies

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000039-php-laravel-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I run `composer audit` with no advisory, so that CI passes and the app runs patched code.

## Functional Requirements
- `composer.lock` pins symfony 7.4.27 or later and guzzle 8.8.1 or later, inside the `^13.46` framework range.
- `composer audit --locked` exits 0.
- The full PHPUnit suite passes on the updated lock.

## Acceptance Criteria
- [ ] AC-1: Clean audit
  - Given the updated lock file
  - When the maintainer runs `composer audit --locked`
  - Then it exits 0 with no advisory
- [ ] AC-2: Suite passes
  - Given `vendor/` installed from the updated lock
  - When PHPUnit runs
  - Then every test passes

## Dependencies
- None.
