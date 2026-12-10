---
title: "Backlog Entry: 0000022 - Spring Boot security findings"
summary: "The open findings from the 0000006 security review of java-spring-versions."
status: "open"
priority: "medium"
theme: "security"
---
# Backlog Entry: 0000022 - Spring Boot security findings

**Source feature:** 0000006-java-spring-versions

**Source phase:** P3

**Deferral source:** human request

**Date filed:** 2026-12-10

---

## Problem

The P3 security review of 0000006 left 9 findings open: S-001, S-002, S-003, S-004, S-005, S-006, S-009, S-010, S-011. The review is at `plan/_archive/0000006-java-spring-versions-2026-12-10/security-report.md`. The table lists each open finding. The review holds the full text and the suggested mitigation.

| Finding | Severity | Category | First location named |
|---------|----------|----------|----------------------|
| S-001 | medium | config | `src/main/resources/application.properties:3` |
| S-002 | medium | config | `Host` |
| S-003 | medium | dependency | `pom.xml:10` |
| S-004 | low | injection | `src/main/java/apiversions/users/ErrorBody.java:16` |
| S-005 | low | config | `X-Content-Type-Options: nosniff` |
| S-006 | low | config | `README.md:40` |
| S-009 | low | iac | `.github/workflows/java-spring-versions.yml:33` |
| S-010 | low | dependency | `api.osv.dev` |
| S-011 | informational | injection | `VersionedHandlerMapping.java:16` |

## Suggested Action

Fix each finding that still holds, or accept it in an ADR with the reason. Keep the shared users contract unchanged.

## Why Deferred

The review rated no finding above medium, and ADR-0004 limits the prototypes to local use. The human asked for the security backlog on 2026-12-10.
