---
title: "Risk Register - 0000027-php-laravel-security"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.18.0"
---
# Risk Register - 0000027-php-laravel-security

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Version:** 0.18.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The app `serve` command fails to replace the framework one. | medium | medium | A test runs `artisan serve --host=0.0.0.0` and checks exit status 2. | open |
| R-002 | technical | The echo cap splits a multi-byte character. | medium | low | `mb_strcut` cuts on a character boundary. | open |
| R-003 | security | A planted `V*/routes.php` runs as code at boot. | low | medium | Code review on every change. The run ADR accepts it. | open |
| R-004 | security | A bare `php -S 0.0.0.0` start bypasses the check. | low | high | The README warning. The run ADR accepts it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Packagist stays reachable from CI. | No `composer audit` run. | open |
| A-002 | `setup-php` serves Composer 2.11.4. | The job fails at set-up. | open |
