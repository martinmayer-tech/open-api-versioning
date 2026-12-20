---
title: "Feature Brief - Go code improvement"
summary: "Resolve each finding of backlog entry 0000046 for the Go prototype under ADR-0038."
status: "approved"
version: "0.27.0"
---
# Feature Brief - Go code improvement

**Feature ID:** 0000038-go-improvement

## Business Goal

The Go prototype ranks last for version separation. The review found no Host allowlist, a loose id parser, open server timeouts, and a retirement that a typo can drop. This row closes all 9 findings of entry 0000046 under ADR-0038, test-first. It also adds the missing isolation test, so Go proves all three guard kinds.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Host allowlist | As a maintainer, I see a foreign `Host` get a JSON 400, so that no rebinding page reads the API | must-have | 1 |
| Strict ids and server limits | As a maintainer, I see one canonical id form and bounded connections, so that ids stay unambiguous and no client holds a connection open | must-have | 1 |
| Safe registration | As a maintainer, I see start-up fail on a retirement for an unknown version or a `v01` name, so that no setting vanishes without a word | must-have | 1 |
| Isolation and hygiene | As a maintainer, I rely on a test that proves each version imports no other, and on `main`-only CI, so that the separation claim holds | should-have | 1 |

## Pulled-in backlog entry 0000046

| Finding | Severity | Decision |
|---------|----------|----------|
| GO-01 no Host allowlist | low | Fix: answer 400 unless `r.Host` is a loopback name, which also covers an absolute-form target |
| GO-02 `+1`, `001`, and overflow ids | low | Fix: an id is 1 to 2147483647 with no sign or leading zero, as in FastAPI and NestJS |
| GO-03 open server timeouts | low | Fix: read, write, and idle timeouts on a tested server builder |
| GO-04 retirement for an unknown version | low | Fix: start-up panics and names the version |
| GO-05 `master` trigger | info | Fix: `main` only (ADR-0038) |
| GO-06 `v01` accepted | info | Fix: `v`, then 1 to 9, then digits, in the registry and the generator |
| GO-07 `main` packages untested | info | Fix: thin `run` functions with tests |
| GO-08 untested behaviours | info | Fix: table cases for each case the entry lists |
| GO-09 action SHAs unverified | info | Fix: P3 checks each SHA against its tag with `git ls-remote` |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| go-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | go-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | go-versions | REST | `docs/interface-contract.md`, plus the host 400 and the id range |

## Stack

| Concern | Decision |
|---------|----------|
| Language | Go 1.27 |
| Runtime | `net/http` |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `go test` with the race detector |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a loopback v1 request gets 200 with retirement headers and `nosniff`.
2. First-run path: start-up registers `v1` and `v2` and panics on a retirement for an unknown version.
3. Error path: a foreign host gets a JSON 400. An id of `+1` or `001` gets the `INVALID_ID` 400.
4. Cross-session continuity: no state. Each fix commits with its test.
