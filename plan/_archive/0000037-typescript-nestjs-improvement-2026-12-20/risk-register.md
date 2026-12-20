---
title: "Risk Register - 0000037-typescript-nestjs-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.26.0"
---
# Risk Register - 0000037-typescript-nestjs-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000037-typescript-nestjs-improvement
**Version:** 0.26.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The strict loader rejects a helper folder under `src/versions`. | low | low | The folder holds only version folders and two files. The error names the folder. | mitigated |
| R-002 | technical | The stricter compiler flags flag existing code. | medium | low | U3 fixes each one. | mitigated |
| R-003 | security | The host rule trusts `req.headers.host`, which hides a second `Host` header. | medium | medium | The rule counts `Host` entries in `req.rawHeaders`, and a test sends two. | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | An npm `overrides` entry can lift the dev-only minimatch without a breaking jest change. | ADR-0041 accepts TS-09 instead. | holds |
