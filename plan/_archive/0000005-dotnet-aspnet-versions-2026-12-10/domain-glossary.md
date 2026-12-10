---
title: "Domain Glossary - 0000005-dotnet-aspnet-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.5.0"
---
# Domain Glossary - 0000005-dotnet-aspnet-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000005-dotnet-aspnet-versions
**Version:** 0.5.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version namespace `VN` serves it under `/api/vN/`. | None | dotnet-aspnet-versions |
| Version namespace | A namespace `Api.Versions.VN` in the folder `Api/Versions/VN/`. It holds its own `UsersController` and response record. | Version folder | dotnet-aspnet-versions |
| Namespace convention | The `VersionByNamespaceConvention` step that gives each controller the version its namespace segment names. | None | dotnet-aspnet-versions |
| IUserService | The interface every version controller calls to read users. The container registers `SeedUserService` for it. | UserService | dotnet-aspnet-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | dotnet-aspnet-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | dotnet-aspnet-versions |
| Container swap | A `ConfigureTestServices` call that replaces `IUserService`. A test uses it to replace the service for every version. | None | dotnet-aspnet-versions |
