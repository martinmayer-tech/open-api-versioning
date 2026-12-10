# Security Report - 0000024-python-fastapi-security

**Scope:** the change in this run: `app/main.py`, `app/deps.py`, both version routers, `app/launcher.py`, `app/__main__.py`, both locks, and the workflow. The reviewer ran live probes against `python -m app` on `127.0.0.1:18400`.

## Backlog 0000017 findings

| Finding | Outcome | Evidence |
|---------|---------|----------|
| 0000001 S-002 unhashed lock | fixed | Every pin in both locks carries hashes. CI installs with `--require-hashes`. `tests/unit/test_supply_chain.py` |
| 0000001 S-004 mixed lock | fixed | `requirements.lock` names no test package. `tests/unit/test_supply_chain.py` |
| 0000001 S-005 drifting runner and Python | fixed | Both jobs use `ubuntu-24.04`, and a step asserts Python 3.12 |
| 0000001 S-006 no audit, no concurrency | fixed | The `scan` job runs OSV-Scanner on both locks. `cancel-in-progress` is off on `main` |
| 0000001 S-007 public docs routes | fixed | `/docs`, `/redoc`, and `/openapi.json` answer 404 in tests and live probes |
| 0000001 S-008 unbounded id, echoed input | fixed, echo accepted | `UserId` bounds the id to 1 to 2147483647. ADR-0030 accepts the JSON echo |
| 0000001 S-009 reload and binding | fixed, CLI bypass accepted | `python -m app` refuses a non-loopback `HOST` with exit 2 and never reloads. ADR-0030 accepts a direct `uvicorn` call |

## Findings in this run

| ID | Finding | Location | Severity | Mitigation | Status |
|----|---------|----------|----------|------------|--------|
| S-001 | The 422 body echoes the rejected path value as JSON. `nosniff` and the JSON content type stop a browser from running it. | `app/api/v1/users.py:26`, `app/api/v2/users.py:27` | Low | `nosniff` on every response | accepted (ADR-0030) |
| S-002 | A direct `uvicorn app.main:app --host 0.0.0.0` call skips the launcher guard. | `app/launcher.py` | Low | The README names the launcher and warns against `--host 0.0.0.0` | accepted (ADR-0030) |
| S-003 | `localhost` passes the guard by name. A changed hosts file could map it to another address. | `app/launcher.py:18` | Low | The hosts file belongs to the local machine owner | accepted |
| S-004 | The OSV-Scanner action commit runs its image by tag, not digest. | `.github/workflows/python-fastapi-versions.yml` | Low | Pinned action SHA. Rows 20 and 21 judge the image point | accepted |
| S-005 | `PORT` takes only an integer from 1 to 65535. Any other value exits 2 before a bind. | `app/launcher.py:30-36` | Low | `tests/unit/test_launcher.py` | mitigated |
| S-006 | No package changes version. `pip-audit` and the locks show no known vulnerability. | `requirements.lock`, `requirements-dev.lock` | Low | CI `scan` job | mitigated |
| S-007 | No auth and no rate limit, unchanged by this run. | Whole app | Low | ADR-0004 | accepted |

No finding is critical, high, or medium. No credential, path traversal, or injection sink exists in the change.

## Risk register

| Risk | Status in code |
|------|----------------|
| R-001 readiness probe reads `/openapi.json` | Mitigated. The probe polls `/api/v1/users/1`. |
| R-002 no matching wheel | Mitigated. Fresh hashed installs passed on Python 3.12 and 3.13. |
| R-003 direct `uvicorn` call | Accepted. S-002. |
| R-004 runner Python changes | Mitigated. The version step fails the job. |

## Overall risk

Low. The run removes surface and adds supply-chain checks.

## Top actions before production

- Add auth before any exposure beyond loopback (ADR-0004).
