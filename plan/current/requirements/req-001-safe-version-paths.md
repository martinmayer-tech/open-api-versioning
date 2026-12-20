---
title: "Requirement: REQ-001 - safe version paths"
summary: "Any version segment gets the contract answer, and the retirement headers follow the path Spring routes on."
status: "draft"
version: "0.29.0"
---
# Requirement: REQ-001 - safe version paths

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-java-spring-improvement
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I see every version segment get the contract answer, so that no path gets a 500 or wrong headers.

## Functional Requirements
- The retirement filter treats any version parse failure as no version, so an overflowing version gets 404.
- The filter reads the path form that Spring routes on, so an encoded or dot-segment path carries no v1 header unless it routes to v1.
- The aliases `v1.0`, `v01`, and `v-1` keep the v1 headers.

## Acceptance Criteria
- [ ] AC-1: Overflowing version
  - Given the app
  - When a client asks for `/api/v99999999999999999999/users/1`
  - Then the status is 404 with an empty body
- [ ] AC-2: Encoded and dot-segment paths
  - Given the app
  - When a client asks for `/api/v%31/users/1` or `/api/v1/../v2/users/1`
  - Then the response carries no v1 header unless Spring routes it to v1

## Dependencies
- None.
