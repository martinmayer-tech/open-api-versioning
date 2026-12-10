---
title: "Risk Register - 0000011-typescript-nestjs-sunset"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.9.0"
---
# Risk Register - 0000011-typescript-nestjs-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-typescript-nestjs-sunset
**Version:** 0.9.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A test that reads the clock breaks after the sunset date. | medium | low | Tests pin the literal header values. | open |
| R-002 | technical | A loose prefix match gives `/api/v10/` the v1 headers. | low | low | The prefix ends with a slash, and a test checks `/api/v10/`. | open |
| R-003 | technical | An error path skips the header step, so a v1 error lacks the headers. | medium | low | Tests check the 404 and 400 responses. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The npm registry stays reachable from the build host and CI. | No install, no tests. | open |
