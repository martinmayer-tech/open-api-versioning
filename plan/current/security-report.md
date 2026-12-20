# Security Report - FastAPI improvement

**Skill:** [validate-and-accept](../../.claude/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000036-python-fastapi-improvement
**Version:** 0.25.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** python-fastapi-versions
**Review Scope:** code review, dependency audit, and threat model

A subagent with a fresh context ran the review against the branch diff. It sent more than 40 crafted `Host` values through raw ASGI scopes and a live uvicorn process. It found no critical, high, or medium issue. The agent fixed three low findings test-first and accepted three.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | config | python-fastapi-versions | `app/security.py` checked only the first of two `Host` headers at the ASGI level. Live uvicorn already rejects duplicates | Refuse a request unless it carries exactly one allowed `Host` | mitigated: `_single_allowed_host`, `tests/api/test_hardening.py` |
| S-002 | low | config | python-fastapi-versions | A WebSocket scope from a foreign host skipped the host rule | Close the handshake with code 1008, which the server turns into 403 | mitigated: `SecurityLayer.__call__`, `tests/api/test_hardening.py` |
| S-003 | low | config | python-fastapi-versions | `discover_versions` skipped a `vN` folder with no `__init__.py`, or a dotted folder, in silence | Raise `VersionPackageError` for any folder under `app/api` with no `__init__.py` | mitigated: `app/main.py`, `tests/api/test_discovery.py` |
| S-004 | low | config | python-fastapi-versions | uvicorn answers a malformed request, such as a NUL in `Host`, with a plain-text 400 and no `nosniff`. The app never sees it | None in the app. The server answers before the ASGI app runs | accepted |
| S-005 | informational | data-exposure | python-fastapi-versions | A 422 body echoes the bad id in `detail[].input`, the FastAPI default. The body goes out under `nosniff` | None for a local prototype | accepted |
| S-006 | informational | config | python-fastapi-versions | An `ImportError` inside a version package reaches the console with its own message. A planted `v1` earlier on `app.api.__path__` shadows the real one | None. Both need write access to the code | accepted |
| S-007 | informational | config | `.github/workflows/python-fastapi-versions.yml` | The workflow sets `contents: read` and `persist-credentials: false`, and it pins actions by SHA. It installs with `--require-hashes`. The venv's own pip is not pinned | None for this run | accepted |

Credentials: the review searched the added lines for secret, token, and key patterns and found none. Path traversal: `/api/v1/../v2/users/1` returned 404. The app reads no file built from user input.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| All 30 pins in `requirements.lock` and `requirements-dev.lock` | as locked | none (OSV querybatch) | n/a | none |
| `ruff` | 0.17.8 | none | n/a | none. The lock carries 18 hashes |
| `mypy` | 2.5.0 | none | n/a | none. The lock carries 52 hashes |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| DNS rebinding reads the local API | A web page resolves its own name to 127.0.0.1 and calls the app | python-fastapi-versions | low | medium | The host allowlist refuses any foreign `Host`, a duplicate, or a WebSocket handshake | none |
| A stray version package goes live | A folder under `app/api` with a bad name or shape | python-fastapi-versions | low | low | Start-up stops with `VersionPackageError` | A valid `vN` folder still goes live with no review step |
| A content-type confusion attack | The browser sniffs an error body | python-fastapi-versions | low | low | `nosniff` on every response the app sends, a 500 included | Server-made 400s, see S-004 |

## Risk register cross-check

| Risk | Verdict | Evidence |
|------|---------|----------|
| R-001 | mitigated | `helper.py` raised `VersionPackageError` with the hint to use `app.core` |
| R-002 | mitigated | `ruff check`, `ruff format --check`, and `mypy` all pass |
| R-003 | mitigated | A raising v1 route returned 500 with `nosniff`, `Deprecation`, and `Sunset` |
| A-001 | holds | The dev lock pins `ruff` and `mypy` with hashes |

## Recommendations

1. Keep the prototype on loopback, as ADR-0004 requires.
2. Run the app behind uvicorn or another server that rejects malformed `Host` headers, so S-004 stays outside the app.
