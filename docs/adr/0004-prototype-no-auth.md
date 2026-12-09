---
title: "ADR 0004: No auth or rate limiting in local prototypes"
summary: "The FastAPI prototype exposes public read endpoints with no auth and no rate limiting, because it runs only on a local host."
status: "proposed"
component: "python-fastapi-versions"
version: "0.1.0"
---
# ADR-0004 - No auth or rate limiting in local prototypes

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-09T22:58:22Z

## Context

The API standard asks for auth and rate limiting on public endpoints. The prototypes run only on a developer host and serve synthetic data.

## Decision

The endpoints carry `security: []` in the OpenAPI spec. The app adds no auth and no rate limiting. The README states that the app must not face a public network.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| API key header | Shows a pattern | Adds logic unrelated to versioning | The north star asks for minimum logic |
| `slowapi` rate limiting | Meets the standard | New dependency, no local need | No public exposure |

## Affected Components

| Component | Impact |
|-----------|--------|
| python-fastapi-versions | Public, unauthenticated reads |

## Consequences

**Positive:**
- The code shows versioning and nothing else.

**Negative:**
- The app is unsafe to deploy without change.

**Risks:**
- A reader deploys the prototype as is. The README warning mitigates this.
