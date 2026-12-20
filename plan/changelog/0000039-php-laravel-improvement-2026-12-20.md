# Changelog (0000039-php-laravel-improvement, 20 Dec 2026)

**Feature:** Laravel code improvement
**Version:** 0.24.0
**PR:** pending. The north-star skill sets the link in its post-merge commit

## What changed

- The lock file moves symfony to 7.4.27 and guzzle to 8.8.1. `composer audit` reports no advisory.
- A `TrustedHost` middleware answers 400 to any host but `localhost`, `127.0.0.1`, or `[::1]`, with a port from 1 to 65535.
- The app sends no CORS header, so no other web page can read the API.
- A malformed v1 URL and a refused v1 request keep both retirement headers.
- In-process tests cover the serve guard. The workflow triggers on `main` only.
- README, the coverage doc, and the metrics block match the code.

## Why

The code review sweep filed nine findings for Laravel, one high. ADR-0038 requires each to end fixed or accepted.

## Deviations

- The P3 security review found open framework CORS and three smaller host rule gaps. A P3 rework fixed them. ADR-0039 replaces the CORS point of ADR-0010.
- The design paths gained `product.yml` at the start of the run.

## Validation results

- All eight suites pass in a clean clone. Laravel runs 108 tests at 100% line coverage.
- 9 of 9 acceptance criteria verified on a live server.
- Security review: 1 medium and 3 low fixed, 2 low accepted. None open above low.

## Skipped phases

None.
