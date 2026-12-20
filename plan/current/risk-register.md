---
title: "Risk Register - 0000036-python-fastapi-improvement"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.25.0"
---
# Risk Register - 0000036-python-fastapi-improvement

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Version:** 0.25.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The strict start-up check rejects a helper package under `app.api`. | low | low | The folder holds only version packages. The error names the package. | mitigated |
| R-002 | technical | ruff or mypy flags existing code. | medium | low | A later unit fixes each finding. | mitigated |
| R-003 | security | The host middleware runs inside the error handler and misses a 500. | medium | medium | A pure ASGI middleware wraps the whole app, and a test raises inside a route. | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | PyPI serves ruff and mypy wheels with hashes for Python 3.12. | The static check runs unpinned, which ADR-0030 forbids. | holds |
