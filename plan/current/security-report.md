# Security Report - 0000035-code-review-sweep

This run adds documents only. It changes no code, workflow, or dependency. The table lists the risks of this change, then the pre-existing findings the review surfaced.

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|-----------|
| S-001 | A review entry could quote a secret from a scanned file | `plan/backlog/0000044-*` to `0000051-*` | Low | The review brief forbids it. A search of all eight entries and reports found no credential |
| S-002 | Entries publish the exact steps that reproduce each finding | `plan/backlog/*-review/entry.md` | Low | Every prototype binds loopback and holds seed data only (ADR-0004). The fixes follow in rows 24 to 31 |
| S-003 | Pre-existing: the Laravel lock file holds symfony 7.4.26 and guzzle 8.6.5 with 26 advisories, 8 high | `src/php-laravel-versions/composer.lock` | High | Not mitigated in code by this run. Row 27 runs next (ADR-0038). The app binds loopback only. The verifier found no upload handling and no trusted proxy, so exploitation is unverified |

## Coverage of the review areas

- Injection points: this run adds no code. The review entries record the input-handling findings for each component.
- Credential handling: no entry or report holds a credential.
- Path traversal: VSM-02 records the metrics tool's symlink and `../` handling. This run reads no path from user input.
- Dependency risk: S-003. All other components audit clean, apart from two audits the sandbox could not run.
- Data exposure: PY-01, TS-01, and GO-01 record a missing `Host` allowlist. ADR-0038 makes the rule apply to every prototype.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 false finding | Mitigated. A separate verifier confirmed all 10 high and medium findings |
| R-002 coverage tool blocked | Mitigated. Every component got a measured figure |
| R-003 secret in a report | Mitigated. The search found none |

## Overall risk

Low for this change. S-003 is a pre-existing high finding outside this run's diff. This run files it, and ADR-0038 moves its row to the front of the queue. Before production use: update the Laravel lock file, which row 27 does.
