---
title: "Domain Glossary - 0000010-python-fastapi-sunset"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.8.0"
---
# Domain Glossary - 0000010-python-fastapi-sunset

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-python-fastapi-sunset
**Version:** 0.8.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Retiring version | A major version that declares a deprecation date and a sunset date. | Deprecated version | python-fastapi-versions |
| Retirement | The type that holds both dates and formats the two headers. | Lifecycle | python-fastapi-versions |
| Deprecation date | The time a version became deprecated. RFC 9745 sends it as `@` plus epoch seconds. | None | python-fastapi-versions |
| Sunset date | The time a version stops responding. RFC 8594 sends it as an HTTP-date. | Retirement date | python-fastapi-versions |
