---
title: "Requirement: REQ-003 - isolation and tests"
summary: "A test proves each version namespace uses no other, and tests cover each bind-check input and branch."
status: "draft"
version: "0.28.0"
---
# Requirement: REQ-003 - isolation and tests

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-dotnet-aspnet-improvement
**Source:** US-003
**Priority:** should-have

## User Story

As a maintainer, I rely on a test that proves each version uses no other, and on tests for each bind-check input.

## Functional Requirements
- A test finds every type in each `Api.Versions.VN` namespace and fails if a signature or source file names another version namespace.
- The convention test checks each version controller without a fixed count.
- Tests cover a scheme-less address, a missing `]`, a Unix socket, an HTTPS endpoint, and upper-case `LOCALHOST`.

## Acceptance Criteria
- [ ] AC-1: Versions stay apart
  - Given each version namespace
  - When the isolation test runs
  - Then no other version namespace appears
- [ ] AC-2: Planted reference fails
  - Given a test input where V2 names a V1 type
  - When the isolation check runs on it
  - Then it reports the reference

## Dependencies
- None.
