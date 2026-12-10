---
title: "Risk Register - 0000024-python-fastapi-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.15.0"
---
# Risk Register - 0000024-python-fastapi-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Version:** 0.15.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The live test polls `/openapi.json` for readiness, which now answers 404. | high | medium | The probe polls a v1 route. | open |
| R-002 | operational | A hashed install fails where no listed file matches the platform. | low | medium | `pip-compile` records the hash of every published file. | open |
| R-003 | security | A developer runs `uvicorn --host 0.0.0.0` and skips the launcher. | low | medium | The README names the launcher. ADR-0030 accepts the gap. | open |
| R-004 | technical | `ubuntu-24.04` changes its system Python. | low | low | The workflow fails on any version but 3.12. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | PyPI stays reachable from the build host and CI. | No install, no tests. | open |
