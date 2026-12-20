---
title: "Feature Brief - Laravel code improvement"
summary: "Resolve each finding of backlog entry 0000047 for the Laravel prototype under ADR-0038."
status: "approved"
version: "0.24.0"
---
# Feature Brief - Laravel code improvement

**Feature ID:** 0000039-php-laravel-improvement

## Business Goal

The Laravel lock file holds symfony and guzzle releases with 26 published advisories, so the next CI run fails its audit. The review also found eight lower findings. This row closes all nine under ADR-0038, and each fix starts with a failing test.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Patched dependencies | As a maintainer, I run `composer audit` with no advisory, so that CI passes and the app runs patched code | must-have | 1 |
| Retirement headers on every v1 error | As a client, I get `Deprecation` and `Sunset` on a malformed v1 URL too, so that the contract holds for every v1 response | must-have | 1 |
| Host allowlist | As a maintainer, I see the app reject a foreign `Host` header, so that a DNS rebinding page cannot read the local API | must-have | 1 |
| Tested serve guard and CI | As a maintainer, I see coverage of the serve guard and a `main`-only workflow, so that both stay correct | should-have | 1 |

## Pulled-in backlog entry 0000047

| Finding | Severity | Decision |
|---------|----------|----------|
| PHP-01 lock file advisories | high | Fix: update symfony to 7.4.27 or later and guzzle to 8.8.1 or later |
| PHP-02 retirement headers miss the malformed-URL 400 | low | Fix: prepend `AddRetirementHeaders` |
| PHP-03 serve guard has 0% coverage | low | Fix: in-process tests of both branches |
| PHP-04 stale coverage doc | low | Fix: record the measured figure |
| PHP-05 README layout | low | Fix: list every file |
| PHP-06 `master` trigger | low | Fix: trigger on `main` only (ADR-0038) |
| PHP-07 no Host allowlist | info | Fix: answer 400 to a foreign host (ADR-0038) |
| PHP-08 action SHAs unverified | info | Fix: `git ls-remote` confirms both SHAs match their tags |
| PHP-09 latency figure on STDERR | info | Fix: put the figure in the assertion message |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| php-laravel-versions | microservice | existing | Serves the users API in v1 and v2 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Seed users (in memory) | php-laravel-versions | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| client | php-laravel-versions | REST | `docs/interface-contract.md`, unchanged |

## Stack

| Concern | Decision |
|---------|----------|
| Language | PHP 8.3 |
| Runtime | PHP CLI server |
| Framework | Laravel 13 |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | PHPUnit with PCOV |
| IaC | none |
| Cloud | none |
| Compute | local |

## Scenario Paths

1. Happy path: a v1 request with a loopback host gets 200 with both retirement headers.
2. First-run path: `composer install` from the updated lock passes `composer audit`.
3. Error path: a foreign host gets a 400 JSON body with `nosniff`. A malformed v1 URL gets 400 with both retirement headers.
4. Cross-session continuity: no state. Each fix commits with its test.
