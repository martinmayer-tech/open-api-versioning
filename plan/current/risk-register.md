---
title: "Risk Register - 0000002-typescript-nestjs-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.1.0"
---
# Risk Register - 0000002-typescript-nestjs-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000002-typescript-nestjs-versions
**Version:** 0.2.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | TypeScript 7 drops the legacy decorators that NestJS dependency injection needs. | medium | medium | Fall back to the latest TypeScript release with legacy decorator support. Record an ADR. | open |
| R-002 | operational | The inherited `pack-tests` CI failure (backlog 0000009) needs human approval at merge. | high | medium | Ask the human at P4 for approval before the merge. | open |
| R-003 | security | An npm dependency gains a high advisory. | low | medium | Run `npm audit --omit=dev --audit-level=high` in P3 and in CI. | mitigated |
| R-004 | technical | The folder loader imports any `src/versions/vN/` folder, so a stray folder becomes a live version. | low | low | The name rule requires `v` plus digits and a `VersionModule` export. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The npm registry stays reachable from the build host and CI. | No install, no tests. | open |
