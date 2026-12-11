---
title: "Requirement: REQ-003 - patched CI"
summary: "The build uses Tomcat 11.0.30, CI runs on a pinned image every week, and the convention test counts every versioned handler."
status: "draft"
version: "0.20.0"
---
# Requirement: REQ-003 - patched CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-java-spring-security
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I build on a patched Tomcat, a pinned runner, and a weekly scan, so that CI catches new advisories.

## Functional Requirements
- `pom.xml` sets `tomcat.version` to `11.0.30` (S-003).
- Both jobs run on `ubuntu-26.04`. A step fails unless `java -version` names major version 25 (S-009).
- Each `uses:` line pins a full SHA with an exact release comment. `cancel-in-progress` is false on `main` (S-009).
- A weekly `schedule:` runs the workflow, so the scan sees new advisories (S-010).
- `ConventionTest` counts every handler that `versionOf` versions, not a package prefix (S-011).
- The README and `docs/risk.md` state the full version alias rule (S-006).

## Acceptance Criteria
- [ ] AC-1: Patched Tomcat
  - Given the test classpath
  - When a test reads the Tomcat server number
  - Then it is 11.0.30 or later
- [ ] AC-2: Pinned workflow
  - Given the workflow file
  - When a test reads it
  - Then it names `ubuntu-26.04` twice, the Java check, the weekly schedule, the scan, the `main` guard, and exact release comments
- [ ] AC-3: Full convention count
  - Given the handler mapping
  - When the convention test lists every handler with a version
  - Then it finds 3, the imported probe v3 included, each with its package version

## Dependencies
- None.
