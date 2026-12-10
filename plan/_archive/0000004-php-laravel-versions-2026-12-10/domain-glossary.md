---
title: "Domain Glossary - 0000004-php-laravel-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.4.0"
---
# Domain Glossary - 0000004-php-laravel-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000004-php-laravel-versions
**Version:** 0.4.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version folder `VN` serves it under `/api/vN/`. | None | php-laravel-versions |
| Version folder | A folder `app/Versions/VN/` that holds its own `routes.php` and `UserController`. | None | php-laravel-versions |
| Version route loading | The `VersionServiceProvider` step that finds version folders and loads each `routes.php` under its prefix. | None | php-laravel-versions |
| UserService | The interface every version controller calls to read users. The container binds it to `SeedUserService`. | None | php-laravel-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | php-laravel-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | php-laravel-versions |
| Container swap | A `$this->app->instance(UserService::class, $fake)` call. A test uses it to replace the service for every version. | None | php-laravel-versions |
