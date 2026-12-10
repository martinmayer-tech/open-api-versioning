---
title: "ADR 0030: FastAPI security findings fixed by surface cuts, a loopback launcher, and hashed locks"
summary: "The FastAPI prototype drops its docs routes, bounds the id, sends nosniff, starts only on loopback, and installs hashed, scanned locks. Two residual points stay accepted."
status: "proposed"
component: "python-fastapi-versions"
version: "0.15.0"
---
# ADR-0030 - FastAPI security findings fixed by surface cuts, a loopback launcher, and hashed locks

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000024-python-fastapi-security
**Component:** python-fastapi-versions
**Decided by:** agent
**Date:** 2026-12-10T20:42:37Z

## Context

Backlog 0000017 lists 7 open findings from the 0000001 security review. ADR-0029 sets the shared baseline. Each finding still holds on `main`.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-002 | fixed | Both locks carry hashes from `pip-compile --generate-hashes`. CI installs with `--require-hashes`. |
| S-004 | fixed | `requirements.lock` holds the runtime packages. `requirements-dev.lock` adds the test packages. |
| S-005 | fixed | The jobs run on `ubuntu-24.04`, and a step fails unless `python3` reports 3.12. |
| S-006 | fixed | A `scan` job runs OSV-Scanner on both locks, as ADR-0020 set for Rust. A concurrency group cancels superseded runs off `main` only. |
| S-007 | fixed | `create_app()` turns off `/docs`, `/redoc`, and `/openapi.json`. Tests read the schema in process. |
| S-008 | fixed, echo accepted | Both routers bound `id` to 1 to 2147483647. The 422 body still echoes the input. JSON encoding and `nosniff` stop a browser from running it. |
| S-009 | fixed, CLI bypass accepted | `python -m app` refuses a non-loopback `HOST` and never reloads. A developer who calls `uvicorn` directly skips the guard. ADR-0004 already limits the app to local use. |

- CI drops the editable install. It fetched setuptools outside any lock, and the tests need no install.
- The checkout comment names `v4.4.0`, the release behind the pinned SHA.
- The OSV-Scanner action runs its image by tag. The Spring and axum rows judge that point.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `pip-audit` in CI | Python-native audit | Needs its own locked install | OSV-Scanner already runs under ADR-0020 |
| `actions/setup-python` pinned by SHA | Exact patch version | One more third-party action | The pinned runner image fixes the minor version |
| Docs routes behind an env flag | Keeps `/docs` for local use | One more code path to test | The checked-in spec already documents the API |
| A custom 422 body with no echo | Removes the echo | Changes the shared error contract | ADR-0029 keeps the contract |
| A server-address check per request | Catches a direct `uvicorn` call | Rejects work after the bind, not before | The launcher stops the bind itself |

## Consequences

**Positive:**
- No finding of 0000001 stays open.
- A changed package on PyPI fails the hashed install.

**Negative:**
- A lock update needs `pip-compile`, not a hand edit.

**Risks:**
- A direct `uvicorn --host 0.0.0.0` call still binds. The README names the launcher.

## Related ADRs

- ADR-0004 - related-to
- ADR-0020 - related-to
- ADR-0029 - implements
