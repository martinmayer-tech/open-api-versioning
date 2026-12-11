---
title: "Requirement: REQ-003 - pinned CI"
summary: "CI runs on a pinned image with a pinned PHP minor and Composer release, names exact action releases, and never cancels a run on main."
status: "draft"
version: "0.18.0"
---
# Requirement: REQ-003 - pinned CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I build on a pinned runner, PHP, and Composer release, so that CI stays reproducible.

## Functional Requirements
- The job runs on `ubuntu-26.04` with `php-version: '8.3'` and `tools: composer:2.11.4` (S-010).
- A step fails unless PHP reports 8.3 and Composer reports 2.11.4.
- Each `uses:` line pins a full SHA with an exact release comment (S-010).
- `cancel-in-progress` is false on `main` (S-017).
- The `composer audit` step stays.

## Acceptance Criteria
- [ ] AC-1: Pinned workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04`, PHP 8.3, Composer 2.11.4, the version check, `composer audit`, and the `main` guard
- [ ] AC-2: Exact action pins
  - Given the workflow file
  - When a test reads each `uses:` line
  - Then each pins a full SHA with an exact release comment

## Dependencies
- None.
