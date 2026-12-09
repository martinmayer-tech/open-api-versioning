---
title: "Domain Glossary - 0000001-python-fastapi-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.1.0"
---
# Domain Glossary - 0000001-python-fastapi-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000001-python-fastapi-versions
**Version:** 0.1.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The package `vN` serves it under `/api/vN/`. | None | python-fastapi-versions |
| Version package | A Python package under `app/api/` named `vN` that exposes a module-level `router`. | None | python-fastapi-versions |
| Version discovery | The app factory step that finds version packages by naming convention and mounts each `router`. | None | python-fastapi-versions |
| UserService | The shared domain service that every version calls to read users. | None | python-fastapi-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | python-fastapi-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | python-fastapi-versions |
| Dependency override | A FastAPI `dependency_overrides` entry. A test uses it to replace the UserService for every version. | None | python-fastapi-versions |
