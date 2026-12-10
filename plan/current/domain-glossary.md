---
title: "Domain Glossary - 0000006-java-spring-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.6.0"
---
# Domain Glossary - 0000006-java-spring-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000006-java-spring-versions
**Version:** 0.6.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version package `vN` serves it under `/api/vN/`. | None | java-spring-versions |
| Version package | A package `apiversions.versions.vN`. It holds its own `UsersController` and response record. | Version folder | java-spring-versions |
| Package convention | The `VersionedHandlerMapping` step that gives each controller the path prefix and version its package names. | None | java-spring-versions |
| UserService | The interface every version controller calls to read users. Spring creates one `SeedUserService` bean for it. | None | java-spring-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | java-spring-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | java-spring-versions |
| Bean swap | A test bean that replaces `UserService`. A test uses it to replace the service for every version. | Container swap | java-spring-versions |
