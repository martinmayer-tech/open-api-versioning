# Security Report - 0000027-php-laravel-security

**Scope:** the change in this run: `app/Http/SecurityHeaders.php`, `app/Console/`, `app/Users/UserId.php`, `app/Users/InvalidUserId.php`, `bootstrap/app.php`, and the workflow. The reviewer ran live probes against `artisan serve` on `127.0.0.1`.

## Backlog 0000020 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000004 S-003 unchecked serve host | fixed | `artisan serve` exits 2 on a host that is not loopback. A bare `php -S` start stays covered by the README only (ADR-0033) |
| 0000004 S-005 unbounded echo | fixed | The message quotes at most 64 bytes, cut on a character boundary |
| 0000004 S-006 no `nosniff`, `X-Powered-By` | fixed | `SecurityHeaders` runs first and sets `nosniff` and removes `X-Powered-By` on every response |
| 0000004 S-007 newline alias | fixed | The pattern ends in `\z`. `1%0A` gets a 400 |
| 0000004 S-008 planted `V*/routes.php` | accepted (ADR-0033) | It needs write access to the source tree. Code review covers it |
| 0000004 S-010 floating runner and tools | fixed | `ubuntu-26.04`, PHP 8.3, Composer 2.11.4, a version check, and the `v4.4.0` comment |
| 0000004 S-017 cancelled runs on `main` | fixed | `cancel-in-progress` is false on `main` |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | A bare `php -S 0.0.0.0:8000` start bypasses the serve check. | `README.md` | Low | The README tells the reader to keep it on `127.0.0.1` | accepted |
| S-002 | `localhost` passes by name. The server binds what the resolver returns for it. | `app/Console/LoopbackHost.php` | Low | The hosts file belongs to the local machine owner | accepted |
| S-003 | CI takes the newest PHP 8.3 patch, so a patch can change between runs. | `.github/workflows/php-laravel-versions.yml` | Low | The version check pins the minor. The newest patch carries the newest fixes | accepted |
| S-004 | The malformed-URL 400 returns Laravel's HTML error page. | Framework `ValidatePathEncoding` | Low | `nosniff` stops a browser reading it as a script | mitigated |
| S-005 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change. `composer audit` found no advisory.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 serve override fails | Mitigated. `ServeCommandTest` runs `artisan serve --host=0.0.0.0` and checks exit 2. |
| R-002 echo cap splits a character | Mitigated. `mb_strcut` keeps whole characters, and a test covers it. |
| R-003 planted `V*/routes.php` | Accepted. ADR-0033. |
| R-004 bare `php -S` start | Accepted. S-001. |

## Overall risk

Low. The run closes the network exposure and adds `nosniff`.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
