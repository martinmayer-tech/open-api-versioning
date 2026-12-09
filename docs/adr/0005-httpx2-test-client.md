---
title: "ADR 0005: httpx2 replaces httpx for tests"
summary: "The FastAPI prototype tests use httpx2, because Starlette 1.10 deprecates httpx in its test client."
status: "proposed"
component: "python-fastapi-versions"
version: "0.1.0"
---
# ADR-0005 - httpx2 replaces httpx for tests

**Skill:** [implement](../../ravintio-north-star/skills/ravintio-implement/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-09T23:01:42Z

## Context

The design approved `httpx` for tests. Starlette 1.10 warns that its test client deprecates `httpx` and asks for `httpx2`.

## Decision

The dev dependencies pin `httpx2==2.18.1` in place of `httpx`. The design's approved list now names `httpx2`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep `httpx` and filter the warning | No change | Uses a deprecated path | Good practice favours the supported client |
| Pin an older Starlette | Silences the warning | Breaks the latest-version policy | Version policy |

## Affected Components

| Component | Impact |
|-----------|--------|
| python-fastapi-versions | Test dependency only |

## Consequences

**Positive:**
- The test run shows no deprecation warning.

**Negative:**
- `httpx2` has a smaller user base than `httpx`.

**Risks:**
- The `httpx2` API drifts from `httpx`. Tests use only basic GET calls.
