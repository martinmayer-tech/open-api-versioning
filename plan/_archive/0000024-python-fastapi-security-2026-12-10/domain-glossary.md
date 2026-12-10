---
title: "Domain Glossary - 0000024-python-fastapi-security"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.15.0"
---
# Domain Glossary - 0000024-python-fastapi-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Version:** 0.15.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Loopback address | `localhost`, or an address in `127.0.0.0/8` or `::1`. | Local address | python-fastapi-versions |
| Launcher | The `python -m app` entry point that checks `HOST` and starts uvicorn. | None | python-fastapi-versions |
| Hashed lock | A requirements file that pins each package with `--hash` values. | None | python-fastapi-versions |
| Runtime lock | `requirements.lock`, the packages the app needs to run. | None | python-fastapi-versions |
| Dev lock | `requirements-dev.lock`, the runtime lock plus the test packages. | None | python-fastapi-versions |
