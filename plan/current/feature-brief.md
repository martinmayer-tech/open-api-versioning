---
title: "Feature Brief - FastAPI code improvement"
summary: "Resolve each finding of backlog entry 0000044 for the FastAPI prototype under ADR-0038."
status: "approved"
version: "0.25.0"
---
# Feature Brief - FastAPI code improvement

**Feature ID:** 0000036-python-fastapi-improvement

## Business Goal

The FastAPI prototype ranks first for version separation. But its discovery drops a misnamed version without a word, and its isolation test checks only a string. The review also found no Host allowlist and a 500 that skips the security headers. This row closes all 11 findings of entry 0000044 under ADR-0038, test-first.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Host allowlist and safe errors | As a maintainer, I see the app reject a foreign `Host` and keep its headers on a 500, so that a rebinding page cannot read the API | must-have | 1 |
| Loud discovery | As a maintainer, I see start-up fail on a misnamed or broken version package, so that no version vanishes without a word | must-have | 1 |
| Real isolation test | As a maintainer, I rely on a test that imports one version and proves the other stays unloaded, so that the separation claim holds | must-have | 1 |
| Static checks and hygiene | As a maintainer, I see ruff and mypy in CI, one version string, shared test helpers, and a `main`-only workflow, so that the code stays clean | should-have | 1 |

## Pulled-in backlog entry 0000044

| Finding | Severity | Decision |
|---------|----------|----------|
| PY-01 no Host allowlist | medium | Fix: answer 400 to a host outside the loopback names |
| PY-02 misnamed version package skipped | medium | Fix: start-up fails and names the package |
| PY-03 package with no router or a bad `RETIREMENT` skipped | medium | Fix: start-up fails and names the package |
| PY-04 isolation test checks a string | medium | Fix: a subprocess import test of `sys.modules` |
| PY-05 a 500 skips nosniff and retirement headers | low | Fix: the security headers wrap every response |
| PY-06 untested branches | low | Fix: tests cover each branch |
| PY-07 version string in three places | low | Fix: the app reads the package version |
| PY-08 `v0` and `v01` accepted | low | Fix: the pattern needs `v` then 1 to 9 then digits |
| PY-09 duplicated test helpers | low | Fix: shared `conftest.py` fixtures |
| PY-10 `master` trigger | info | Fix: `main` only (ADR-0038) |
| PY-11 no lint or type check in CI | info | Fix: ruff and mypy, pinned with hashes, in CI |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| python-fastapi-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | python-fastapi-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | python-fastapi-versions | REST | `docs/interface-contract.md`, unchanged |

## Stack

| Concern | Decision |
|---------|----------|
| Language | Python 3.12 |
| Runtime | uvicorn |
| Framework | FastAPI |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | pytest with pytest-cov |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: start-up mounts `v1` and `v2` and refuses any other package under `app.api`.
3. Error path: a foreign host gets a JSON 400. A route error gets a 500 that keeps `nosniff`.
4. Cross-session continuity: no state. Each fix commits with its test.
