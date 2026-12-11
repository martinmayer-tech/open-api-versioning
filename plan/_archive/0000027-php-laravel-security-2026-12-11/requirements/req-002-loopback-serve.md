---
title: "Requirement: REQ-002 - loopback serve"
summary: "The artisan serve command refuses a host that is not loopback and exits with status 2 before it starts the server."
status: "draft"
version: "0.18.0"
---
# Requirement: REQ-002 - loopback serve

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000027-php-laravel-security
**Source:** US-002
**Priority:** must-have

## User Story

As a developer, I start the server bound to loopback only, so that I can't expose it by mistake.

## Functional Requirements
- An app `serve` command replaces the framework command of the same name (S-003).
- With no `--host` and no `SERVER_HOST`, the host stays `127.0.0.1`.
- The host must be `localhost` or a loopback IP in `127.0.0.0/8` or `::1`.
- On any other host, the command prints the reason and exits with status 2 before it starts PHP.

## Acceptance Criteria
- [ ] AC-1: Loopback hosts pass
  - Given the loopback check
  - When it checks `127.0.0.1`, `127.0.0.5`, `localhost`, and `::1`
  - Then it accepts each one
- [ ] AC-2: Other hosts fail
  - Given the loopback check
  - When it checks `0.0.0.0`, `::`, `192.168.1.10`, `example.com`, and an empty host
  - Then it refuses each one
- [ ] AC-3: The command exits 2
  - Given the app
  - When a developer runs `php artisan serve --host=0.0.0.0`
  - Then it exits with status 2 and names the host in its output

## Dependencies
- None.
