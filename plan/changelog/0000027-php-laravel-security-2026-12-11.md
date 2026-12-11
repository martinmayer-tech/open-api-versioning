# Changelog (0000027-php-laravel-security, 11 Dec 2026)

**Feature:** Laravel security findings
**Version:** 0.18.0
**PR:** [#21](https://github.com/martinmayer-tech/open-api-versioning/pull/21). The north-star skill sets the link in its post-merge commit

## What changed

- An app `serve` command replaces the framework one. It exits with status 2 on a host that is not loopback.
- A `SecurityHeaders` middleware runs first. Every response carries `X-Content-Type-Options: nosniff` and no `X-Powered-By`.
- The `INVALID_ID` message quotes at most 64 bytes of the rejected id, cut on a character boundary, then `...`.
- The id pattern ends in `\z`, so a trailing newline gets a 400.
- The workflow runs on `ubuntu-26.04` with PHP 8.3 and Composer 2.11.4 and checks both. CI never cancels a run on `main`.
- ADR-0033 records the outcome of each finding. The component version is 0.6.0.

## Why

Backlog 0000020 held 7 open findings from the 0000004 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the Laravel entry.

## Deviations

- The live check found the framework's malformed-URL 400 without `nosniff`. The middleware moved from last to first, and a test covers that response.
- The API index now lists the id rules in one line under the table. The repeated row notes broke its 300-word limit.

## Validation results

- 412 tests pass across seven components in a clean clone. The CI gate holds Laravel line coverage at 90% or more.
- Live checks verified 8 of 8 acceptance criteria against `artisan serve`.
- Security review: 6 findings fixed and 1 accepted in ADR-0033. No finding sits above low.

## Skipped phases

None.
