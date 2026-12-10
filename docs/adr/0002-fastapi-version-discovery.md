---
title: "ADR 0002: FastAPI version discovery by package convention"
summary: "The FastAPI app mounts every app.api.vN package router by naming convention and injects one shared UserService with Depends."
status: "accepted"
component: "python-fastapi-versions"
version: "0.1.0"
---
# ADR-0002 - FastAPI version discovery by package convention

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-09T22:58:22Z

## Context

The north star asks for parallel major versions joined by injection and convention, with each version in its own files.

## Decision

- Stack: Python 3.12 or later, FastAPI, uvicorn, pytest, and httpx.
- `create_app()` walks `app.api` with `pkgutil.iter_modules`. It imports each subpackage whose name matches `v[0-9]+` and mounts its `router` under `/api/{name}`.
- A provider function `get_user_service` returns the shared `UserService`. Each version route declares it with `Depends`. Tests swap it with one `dependency_overrides` entry.
- Version packages hold only their routes and response models. They import the domain module, never each other.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Explicit `include_router` list in `main.py` | Clear | Each version edits a central file | Breaks the convention goal |
| Entry points in `pyproject.toml` | Plugin-grade | Needs a reinstall per version | Too heavy for a prototype |
| Header versioning with one router | One path set | Mixes versions in one handler | Breaks the separate-files goal |

## Affected Components

| Component | Impact |
|-----------|--------|
| python-fastapi-versions | Defines its layout and routing |

## Consequences

**Positive:**
- A new version needs one new package and no other edit.

**Negative:**
- Import-time discovery hides the version list from a reader of `main.py`.

**Risks:**
- A stray `vN` folder becomes a live version. The `router` attribute check limits this.
