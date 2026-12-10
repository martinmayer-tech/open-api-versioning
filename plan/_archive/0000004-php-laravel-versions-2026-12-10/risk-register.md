---
title: "Risk Register - 0000004-php-laravel-versions"
summary: "Technical, operational, and security risks with their mitigations."
status: "draft"
version: "0.4.0"
---
# Risk Register - 0000004-php-laravel-versions

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md) (updated by any agent that identifies a new risk)
**Feature:** 0000004-php-laravel-versions
**Version:** 0.4.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Laravel boot time per request breaches the 50 ms p95 target under the built-in server. | medium | medium | Run the system test server with OPcache on. Record a deviation if the target fails. | open |
| R-002 | technical | PHPUnit 13 needs PHP 8.4, and the host runs PHP 8.3. | high | low | Pin PHPUnit 12.5, which supports PHP 8.3. CI uses PHP 8.3 too. | mitigated |
| R-003 | security | A Composer dependency gains a known advisory. | low | medium | Run `composer audit` in P3 and in CI. | mitigated |
| R-004 | technical | The provider loads any `app/Versions/VN/routes.php`, so a stray folder becomes a live version. | low | low | The name rule needs `V` plus digits and a `routes.php` file. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Packagist stays reachable from the build host and CI. | No install, no tests. | open |
