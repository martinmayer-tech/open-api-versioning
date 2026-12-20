# Design - 0000039-php-laravel-improvement

## Feature
- Problem: the Laravel prototype carries 26 dependency advisories and eight lower review findings.
- Adoption mode: standard-iterative (signal: 23 archived runs beside eight components)
- Feature ID: 0000039-php-laravel-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I run `composer audit` with no advisory, so that CI passes and the app runs patched code.
  - US-002: As a client, I get `Deprecation` and `Sunset` on a malformed v1 URL, so that the contract holds for every v1 response.
  - US-003: As a maintainer, I see the app reject a foreign `Host` header, so that a rebinding page cannot read the local API.
  - US-004: As a maintainer, I see tests of the serve guard and a `main`-only workflow, so that both stay correct.
- Acceptance criteria confirmed: 9
- Constraints: the users contract stays as it is. ADR-0004, ADR-0029, ADR-0033, and ADR-0038 apply.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms in the live server test, as today
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]`. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: `composer audit --locked` exits 0, and line coverage of `app/` reaches 95% or more.

## Engineering Layer
- Stack: PHP 8.3, Laravel 13, PHPUnit with PCOV, Composer 2.
- Components: php-laravel-versions, which serves the users API in v1 and v2.
- Data ownership: php-laravel-versions owns its in-memory seed users.
- Deployment: local PHP server on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: dependency update first, then the code fixes, then docs.

## Component Paths
- src/php-laravel-versions/
- .github/workflows/php-laravel-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the nine findings of entry 0000047.
- Out: other components, and contract changes.
- Deferred: nothing deferred.

## Assumptions
- symfony 7.4.27 and guzzle 8.8.1 fit the `^13.46` framework range - impact if wrong: the update needs a framework bump and its own ADR.

## Risks
- The update changes framework behaviour (likelihood low, impact medium): the full suite runs after the update.
- The host check rejects a test client host (likelihood medium, impact low): PHPUnit sends `localhost`, which the list allows.

## Dependencies
- Upstream: row 23 merged.
- Downstream: none.
- Approved dependencies: patch and minor updates of the locked symfony and guzzle packages. No package joins.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - patched-dependencies | ravintio-implement | Lock file update with the audit as its test |
| REQ-002 - retirement-headers-on-errors | ravintio-implement | One middleware order change with a feature test |
| REQ-003 - host-allowlist | ravintio-implement | One middleware with feature tests |
| REQ-004 - serve-guard-and-ci | ravintio-implement | Tests and workflow change |

## Repo Instructions
None

## Version
- 0.24.0 (minor bump from 0.23.0)

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:19 PM UTC
