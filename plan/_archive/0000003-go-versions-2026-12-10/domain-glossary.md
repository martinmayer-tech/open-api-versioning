---
title: "Domain Glossary - 0000003-go-versions"
summary: "Definitions of domain terms used within this feature."
status: "draft"
version: "0.3.0"
---
# Domain Glossary - 0000003-go-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that introduces a new domain term)
**Feature:** 0000003-go-versions
**Version:** 0.3.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Major version | A breaking release of the API contract. The version package `vN` serves it under `/api/vN/`. | None | go-versions |
| Version package | A Go package in `internal/versions/vN/` that registers one factory in `init()`. | None | go-versions |
| Version registry | The map in `internal/versions` from a version name to its factory. | None | go-versions |
| Factory | A function that takes a `users.Service` and returns the `http.Handler` of one version. | None | go-versions |
| Generated import list | The file `internal/versions/all/all_gen.go`, which `go generate` writes with one blank import per version package. | None | go-versions |
| users.Service | The interface every version handler calls to read users. | None | go-versions |
| User | A domain entity with an `id`, a given name, and a family name. | None | go-versions |
| Representation | The version-specific JSON shape of a User. Version 1 returns one `name` field. Version 2 returns `givenName` and `familyName`. | None | go-versions |
| Fake service | A test type that implements `users.Service`. A test passes it to `app.New` to replace the service for every version. | None | go-versions |
