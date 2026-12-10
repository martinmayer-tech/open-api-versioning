# Security Report - python-fastapi-versions

**Skill:** [validate-and-accept](../../ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md)
**Feature:** 0000001-python-fastapi-versions
**Wave:** not waved
**Version:** 0.1.0

> It is advisory. The review makes no code changes. All findings need human review before action.

## Summary

**Overall Risk Assessment:** medium for production use, low for the stated local prototype use.
**Components Reviewed:** python-fastapi-versions.
**Review Scope:** code review, CI workflow review, dependency pin review (the orchestrator runs pip-audit separately).

Counts by severity: critical 0, high 0, medium 4, low 6, informational 2.

The app serves two read-only routes over a hard-coded in-memory dataset. It has no database, no file access, no shell calls, no outbound calls and no credentials. Request input cannot reach the importer. The main gaps come from the deliberate omission of auth (ADR-0004). Loose supply chain controls in the lock file and CI add the rest.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | auth | python-fastapi-versions | `app/api/v1/users.py:21` and `app/api/v2/users.py:24` serve user records with no authentication and no rate limiting. ADR-0004 accepts this for local use only. Anyone who reaches the port can enumerate ids. | Keep the README warning (README.md:5). Before any shared deployment, add auth and rate limiting at the gateway or in the app. | accepted |
| S-002 | medium | dependency | python-fastapi-versions | `requirements.lock` has exact pins but no hashes. CI installs with plain `pip install -r` (workflow line 36), so a compromised index or mirror could serve altered wheels. | Generate the lock with `pip-compile --generate-hashes` and install with `--require-hashes`. | open |
| S-003 | medium | dependency | python-fastapi-versions | `requirements.lock:11-12` pins `httpx2` and `httpcore2`, and `requirements.lock:23` pins `truststore`. The lock also pins `opentelemetry-api` (line 14) with no declared owner. These names are uncommon and `pyproject.toml:15` declares only `httpx2`. Typosquatting needs ruling out. | P3 checked: the `pydantic` organisation publishes `httpx2` (`pydantic/httpx2`), which requires `httpcore2` and `truststore`. `fastapi` requires `opentelemetry-api`. `pip-audit` found no known vulnerability. | mitigated |
| S-004 | medium | dependency | python-fastapi-versions | The lock mixes runtime and dev packages (pytest, coverage, pytest-cov, httpx2). A production install from the lock would ship test tooling and widen the attack surface. | Split into `requirements.lock` (runtime) and `requirements-dev.lock`. | open |
| S-005 | low | config | python-fastapi-versions | `.github/workflows/python-fastapi-versions.yml:31-34` relies on the runner `python3` with no pinned version. `runs-on: ubuntu-latest` (line 23) also drifts. A runner image change can alter the interpreter under test and break `requires-python >=3.12`. | Pin the runner image or add `setup-python` pinned by SHA. Print and assert the version. | open |
| S-006 | low | config | python-fastapi-versions | The workflow has no `concurrency` group and no `pip-audit` step. Vulnerable pins can pass CI. R-003 relies on the orchestrator run only. | Add `pip-audit -r requirements.lock` to CI and a concurrency group that cancels superseded runs. | open |
| S-007 | low | data-exposure | python-fastapi-versions | `app/main.py:41` keeps FastAPI defaults, so `/docs`, `/redoc` and `/openapi.json` stay public. They list every route and schema. `/docs` loads Swagger assets from a CDN in the browser. The live system test also reads `/openapi.json` (tests/system/test_live_server.py:44). | Set `docs_url=None, redoc_url=None, openapi_url=None` outside development. Move the readiness probe to a health route. | open |
| S-008 | low | injection | python-fastapi-versions | `id: int` at `app/api/v1/users.py:26` and `app/api/v2/users.py:25` rejects non-integers with a 422. The 422 body echoes the rejected input back (FastAPI default). Large and negative integers pass validation. No injection sink exists because the lookup is a dict `.get` at `app/core/users.py:39`. | Add `Path(ge=1)` bounds. Accept the echo, because the value is not rendered as HTML. | open |
| S-009 | low | config | python-fastapi-versions | README.md:40 starts uvicorn with `--reload` and no `--host`, so it binds to 127.0.0.1 by default. This is safe. The code has no guard if a user adds `--host 0.0.0.0` and so breaks the ADR-0004 assumption. `--reload` also watches the file system. | State the binding in the README. Never pass `--host 0.0.0.0` without auth. Drop `--reload` from any non-development command. | open |
| S-010 | informational | injection | python-fastapi-versions | `discover_versions` (`app/main.py:17-30`) builds the import name from `pkgutil.iter_modules(api.__path__)` results, which come from the file system, not from a request. Discovery runs once at import (`app/main.py:48`). No request field reaches `importlib.import_module` (line 28). See the threat model for the residual risks. | No change needed for request input. See S-011. | mitigated |
| S-011 | low | injection | python-fastapi-versions | `app/main.py:14` uses `re.match` with `$`. Python's `$` also matches before a trailing newline, so a directory named `v1\n` would pass the filter. Only someone with write access to `app/api` could create it. Such a person can already run code. | P3 applied `VERSION_PACKAGE.fullmatch` at `app/main.py:23`. | mitigated |
| S-012 | informational | data-exposure | python-fastapi-versions | The 404 body (`app/main.py:33-37`) echoes only the integer id and a fixed message. Unhandled errors return Starlette's generic 500 with no stack trace. No credentials exist anywhere in `app/`, `tests/`, `pyproject.toml`, `requirements.lock` or the workflow (grep for password, secret, token, key found nothing). | None. Keep debug mode off. | mitigated |

## Risk Register Cross-Reference

| Risk | Code verdict | Evidence |
|------|--------------|----------|
| R-001 (no `main` branch) | Not a code risk. Open. | The workflow triggers on `main` and `master` (lines 4 and 9), so CI stays dormant until the human creates one. |
| R-002 (FastAPI release breaks mounting) | Partly mitigated. | `pyproject.toml:7-8` pins exact versions, which is stronger than ranges. Discovery tests cover mounting. The lock has no hashes (S-002), and the mitigation text says ranges while the code uses exact pins. Update the register wording. |
| R-003 (dependency CVE) | Left open in code. | No audit step in CI (S-006). The orchestrator pip-audit run is the only control. Pins are exact, which helps remediation. |
| R-004 (stray `vN` becomes live) | Mostly mitigated. | `app/main.py:14` limits names to `v` plus digits. Line 23 requires a package. Line 29 requires an `APIRouter`. A stray package with a router still goes live, and import errors in it crash startup. S-011 covers the trailing newline gap. |
| A-001 (PyPI reachable) | Left open. | CI and local setup both need PyPI. No cache or mirror exists. Hash pinning (S-002) would add integrity but not availability. |

## Dependency Audit

The orchestrator runs pip-audit separately. This table records pin observations only.

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| fastapi | 0.166.0 | pip-audit: none | low | accept |
| starlette | 1.10.0 | pip-audit: none | low | accept |
| uvicorn | 0.56.0 | pip-audit: none | low | accept |
| pydantic | 2.14.4 | pip-audit: none | low | accept |
| h11 | 0.16.0 | none known at review time (0.16.0 fixed the chunked encoding flaw) | low | accept-risk |
| httpx2, httpcore2 | 2.18.1 | pip-audit: none | medium | provenance confirmed (S-003) |
| opentelemetry-api | 1.46.1 | pip-audit: none | medium | required by `fastapi` (S-003) |
| truststore | 0.10.5 | pip-audit: none | low | required by `httpx2` |
| pytest, pytest-cov, coverage | 9.2.0, 7.1.0, 7.18.0 | pip-audit: none | low | move to a dev-only lock (S-004) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Import of attacker-chosen module | Request path or header reaching `importlib.import_module` | python-fastapi-versions | low | high | Names come from the file system only, so requests cannot reach the importer | None for requests |
| Malicious `vN` package planted on disk | Write access to `app/api` or a poisoned build artefact | python-fastapi-versions | low | high | Name rule, package check, router type check | Import runs arbitrary module code. Protect the tree and review new `vN` folders |
| Id enumeration of users | Scripted GET calls to `/api/vN/users/{id}` | python-fastapi-versions | medium | low | Only two synthetic records exist | No auth or rate limit (S-001) |
| Path traversal | Crafted `id` value | python-fastapi-versions | low | low | The int type rejects non-numeric input, and no file access exists | None |
| Poisoned dependency | Altered wheel from a compromised index | python-fastapi-versions | low | high | Exact pins | No hashes, no CI audit (S-002, S-006) |
| Public exposure of a dev server | A user binds `0.0.0.0` | python-fastapi-versions | low | medium | Default bind 127.0.0.1 and README warning | No code guard (S-009) |
| CI token abuse | Malicious pull request | workflow | low | medium | `permissions: contents: read`, `persist-credentials: false`, SHA-pinned checkout, `pull_request` trigger (not `pull_request_target`), 10 minute timeout | Interpreter and runner image unpinned (S-005) |

## Recommendations

Top actions before production:

1. Add authentication, authorisation and rate limiting (S-001, ADR-0004 supersession).
2. Generate a hashed lock and install with `--require-hashes` (S-002).
3. Verify the provenance of `httpx2`, `httpcore2` and `opentelemetry-api` (S-003).
4. Split runtime and dev locks (S-004).
5. Add `pip-audit` to CI and pin the interpreter and runner image (S-005, S-006).
6. Disable the docs and OpenAPI routes outside development, and move readiness to a health route (S-007).
7. Tighten the version regex with `fullmatch` and bound the id (S-008, S-011).
8. Update R-002 wording to say exact pins.

## Code review findings

1. `app/main.py:14` and `app/main.py:23` - switch to `re.fullmatch(r"v[0-9]+", name)` so a trailing newline cannot pass.
2. `app/main.py:29-30` - log a warning when a `vN` package has no `APIRouter`, because discovery drops it silently.
3. `app/api/v1/users.py:26` and `app/api/v2/users.py:25` - declare `id: Annotated[int, Path(ge=1)]`. The name `id` also shadows a builtin, so alias it to `user_id`.
4. `app/api/v2/users.py:24` - add the `responses={404: ...}` entry that v1 has at `app/api/v1/users.py:21-25`, so both versions document USER_NOT_FOUND in OpenAPI.
5. `requirements.lock:1-26` and `pyproject.toml:11-16` - split runtime and dev locks and drop unused packages.

## P3 follow-up

- `pip-audit -r requirements.lock` found no known vulnerability.
- P3 rebuilt the lock in a fresh venv, which dropped a stale `httpcore` pin.
- P3 applied code review findings 1 and 4. Findings 2, 3, and 5 stay as recommendations, because the north star asks for minimum logic.
