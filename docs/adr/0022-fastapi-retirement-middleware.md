---
title: "ADR 0022: FastAPI retirement headers from a package value and one middleware"
summary: "A FastAPI version package exports RETIREMENT, and one HTTP middleware adds the Deprecation and Sunset headers to that version's responses."
status: "accepted"
component: "python-fastapi-versions"
version: "0.8.0"
---
# ADR-0022 - FastAPI retirement headers from a package value and one middleware

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-python-fastapi-sunset
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-10T18:57:32Z

## Context

ADR-0021 sets the header values for every prototype. The FastAPI app finds each version package by name (ADR-0002). The 404 handler, the 422 validation response, and the 405 response all run outside the route.

## Decision

- `app.core.lifecycle.Retirement` holds both dates and formats both headers.
- A version package may export `RETIREMENT`. `create_app()` reads it while it mounts the package.
- One HTTP middleware adds the headers to each response under `/api/vN/` for a version that declares `RETIREMENT`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A router dependency that sets the headers | Lives in the version package | Skips the 404 handler and 422 responses | Misses error responses |
| FastAPI `deprecated=True` | Built in | Marks the OpenAPI document only and sends no header | Sends no header |
| A custom `APIRoute` class per version | Scoped to the version | Still skips request validation errors | Misses 422 responses |

## Affected Components

| Component | Impact |
|-----------|--------|
| python-fastapi-versions | Adds `Retirement`, the middleware, and v1's `RETIREMENT` |

## Consequences

**Positive:**
- Every v1 response carries the headers, errors included.

**Negative:**
- The middleware checks the path of every request.
- The app still serves v1 after the sunset time. No code enforces it.

**Risks:**
- A loose prefix gives `/api/v10/` the v1 headers. The prefix ends with a slash, and a test checks it.

## Related ADRs

- ADR-0002 - related-to
- ADR-0021 - related-to
