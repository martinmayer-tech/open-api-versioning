---
title: "Risk Register - 0000001-python-fastapi-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.1.0"
---
# Risk Register - 0000001-python-fastapi-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000001-python-fastapi-versions
**Version:** 0.1.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The origin has no `main` branch, so P4 cannot merge a PR into `main`. | high | high | The human creates `main`. The pipeline stops at P4 until then. | open |
| R-002 | technical | A FastAPI release changes router mounting and breaks version discovery. | low | low | Pin exact versions in `pyproject.toml` and `requirements.lock`. Discovery tests cover mounting. | mitigated |
| R-003 | security | A dependency gains a known high CVE. | low | medium | Run `pip-audit` in P3. | open |
| R-004 | technical | Discovery imports any module under `app/api` named `vN`, so a stray folder becomes a live version. | low | low | The name rule requires `v` plus digits and a module-level `router`. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | PyPI stays reachable from the build host and CI. | No install, no tests. | open |
