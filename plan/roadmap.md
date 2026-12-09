---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

Every prototype serves the same minimal contract: `GET /v1/users/{id}` and `GET /v2/users/{id}`. One shared domain service backs both versions. Each version lives in its own module and joins the app by convention, not by edits to a central file.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-python-fastapi-versions | Python FastAPI prototype | Walking skeleton: version packages auto-discovered, service injected with `Depends`, unit and API tests, CI job | active | - |
| 2 | 0000002-typescript-fastify-versions | TypeScript Fastify prototype | Version plugins loaded from a folder convention, service injected through a container | planned | - |
| 3 | 0000003-go-versions | Go prototype | Version packages self-register through `init()`, service injected through an interface | planned | - |
| 4 | 0000004-java-spring-versions | Java Spring Boot prototype | Version controllers in separate packages, routed by the framework's version support, service injected by Spring | planned | - |
| 5 | 0000005-rust-axum-versions | Rust axum prototype | Version modules implement a shared trait and merge into one router, service injected as state | planned | - |
| 6 | 0000006-ruby-sinatra-versions | Ruby Sinatra prototype | Version apps mounted by file convention through Rack, service injected at construction | planned | - |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-09T22:54:33Z: roadmap written from the north star.
- 2026-12-09T22:54:56Z: 0000001-python-fastapi-versions set to active (first planned row).
