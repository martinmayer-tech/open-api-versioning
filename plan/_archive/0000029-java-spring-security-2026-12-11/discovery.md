---
title: "Discovery - 0000029-java-spring-security"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000029-java-spring-security

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/java-spring-versions` exists, and the run changes it |
| Git pre-flight | `claude/zealous-feynman-l3fomx` starts at origin/main (PR #22) plus its merge record |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.19.0`. The component version is `0.7.0`.
- Source: backlog 0000022 lists 9 open findings from the 0000006 security review.
- Constraining ADRs: ADR-0004 (no auth), ADR-0015 (package versioning and its aliases), ADR-0029 (the shared hardening baseline).
- Each finding still holds on `main`:
  - S-001: `--server.address=0.0.0.0` binds every interface. No code refuses it.
  - S-002: any `Host` value, or none, gets a 200.
  - S-003: Spring Boot 4.2.0 manages Tomcat 11.0.27. Maven Central lists 11.0.30.
  - S-004: `ErrorBody.invalidId` echoes the raw id with no length cap.
  - S-005: no response carries `nosniff`.
  - S-006: the docs name `v1.0` and `v01` as the only aliases. Spring's parser accepts more.
  - S-009: both jobs run on `ubuntu-latest`, and the checkout comment names `v4`. `cancel-in-progress` is true on `main`.
  - S-010: the OSV scan runs only when the workflow runs.
  - S-011: the convention test counts controllers by package prefix only.
- The last green `main` run used `ubuntu-26.04` and Java 25.0.5.1.
- Baseline: pending.
