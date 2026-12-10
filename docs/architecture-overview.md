# Architecture Overview

## System Summary

The repository holds prototypes that show parallel major API versions in one codebase. One prototype exists: a FastAPI app. It serves the users contract in v1 and v2 and runs on a local host.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| python-fastapi-versions | microservice | Serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` | active |

## Communication Patterns

```mermaid
flowchart LR
    C[API client] -->|HTTP| M[app.main]
    M -->|/api/v1| V1[app.api.v1]
    M -->|/api/v2| V2[app.api.v2]
    V1 -->|Depends| S[UserService]
    V2 -->|Depends| S
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| In-memory user seed (2 users) | python-fastapi-versions | none |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| `fastapi`, `uvicorn` | PyPI | python-fastapi-versions |

## Key Architectural Decisions

- ADR-0002: `app.main` mounts each `app.api.vN` package by naming convention. A `Depends` provider injects one shared `UserService`.
- ADR-0003: The component owns its in-memory user seed.
- ADR-0004: The prototype has no auth or rate limiting. It must not face a public network.
- ADR-0005: Tests use `httpx2` in place of `httpx`.
