---
title: "Domain Glossary - 0000002-typescript-nestjs-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.1.0"
---
# Domain Glossary - 0000002-typescript-nestjs-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000002-typescript-nestjs-versions
**Version:** 0.2.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version module `vN` serves it under `/api/vN/`. | None | typescript-nestjs-versions |
| Version module | A NestJS module in `src/versions/vN/version.module.ts` that exports `VersionModule`. | None | typescript-nestjs-versions |
| Version module loading | The app step that finds version modules by folder convention and imports each one. | None | typescript-nestjs-versions |
| URI versioning | NestJS routing that maps `/api/vN` to controllers that declare `version: 'N'`. | None | typescript-nestjs-versions |
| UserService | The shared domain service that every version controller calls to read users. | None | typescript-nestjs-versions |
| UsersCoreModule | The module that provides and exports `UserService`. | None | typescript-nestjs-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | typescript-nestjs-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | typescript-nestjs-versions |
| Provider override | An `overrideProvider(UserService)` call in a Nest testing module. A test uses it to replace the UserService for every version. | None | typescript-nestjs-versions |
