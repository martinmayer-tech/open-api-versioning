---
title: "ADR 0039: Laravel review findings closed"
summary: "Row 27 fixes all nine findings of backlog entry 0000047, led by a dependency update that clears 26 advisories."
status: "accepted"
component: "php-laravel-versions"
version: "0.24.0"
---
# ADR-0039 - Laravel review findings closed

**Feature:** 0000039-php-laravel-improvement
**Decided by:** agent
**Date:** 2026-12-20T19:20:38Z

## Context

The code review sweep filed nine findings for the Laravel prototype in backlog entry 0000047. One is high: the lock file holds symfony 7.4.26 and guzzle 8.6.5, with 26 published advisories. ADR-0038 sets the closure rule and the host rule.

## Decision

- PHP-01: update the locked symfony packages to 7.4.27 or later and guzzle to 8.8.1 or later, inside the `^13.46` framework range.
- PHP-02: prepend `AddRetirementHeaders`, so the framework's malformed-URL 400 carries both retirement headers.
- PHP-07: a prepended `TrustedHost` middleware answers 400 with a JSON body to any host outside `localhost`, `127.0.0.1`, and `[::1]`. `SecurityHeaders` wraps it, so the 400 carries `nosniff`.
- P3 security review S1: the app sends no CORS allow header to any origin. Framework CORS allowed any origin, so any page could read the API with no rebinding. This replaces the CORS point of ADR-0010.
- P3 security review S2 to S4: the host rule accepts only a port from 1 to 65535. `AddRetirementHeaders` wraps `TrustedHost`, so a refused v1 request keeps its retirement headers. The refusal uses the request's HTTP version.
- P3 security review S5 and S6 stay as they are. `serve --host=127.0.0.2` starts but refuses its own host, which only harms the person who chose it. A second `Host` header changes nothing, because the server checks and routes the same value.
- PHP-03: in-process tests cover both branches of the serve guard.
- PHP-06: the workflow triggers on `main` only.
- PHP-04, PHP-05, PHP-09: the docs and the latency test match the code.
- PHP-08: `git ls-remote` confirms both action SHAs match their tags, `actions/checkout` v4.4.0 and `shivammathur/setup-php` 2.40.0.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Laravel's own `TrustHosts` middleware | Framework code | It needs `APP_URL` and suits subdomains, not a fixed list | A small middleware states the list plainly |
| Ignore the advisories as unused code | No lock change | CI fails its audit, and http-foundation parses every request | Breaks ADR-0038, which accepts no high finding |
| Keep framework CORS open (ADR-0010) | No config change | Any web page can read the local API | The host rule means nothing while CORS is open |
| Remove guzzle | Fewer packages | The framework requires it | Not possible inside the framework range |

## Consequences

**Positive:**
- The audit passes, and every finding of entry 0000047 ends fixed.
- The Laravel prototype meets the same host rule as ASP.NET Core, Spring Boot, and axum.

**Negative:**
- A client that uses a LAN name gets 400, which ADR-0004 does not support anyway.

**Risks:**
- A later advisory can fail CI again. The audit step reports it on the next push.

## Related ADRs

- ADR-0010 - supersedes in part (CORS)
- ADR-0033 - related-to
- ADR-0038 - related-to
