# Verification Report - 0000035-code-review-sweep

## What ran

- The agent counted the review entries and parsed every findings table at commit `e60e3b0`.
- It ran `backlog-index.mjs`, `docs-check.mjs check`, `docs-check.mjs ship`, and `consistency-check.mjs`.
- A separate verifier subagent reproduced all 10 high and medium findings on the current code. It started apps on loopback, sent requests, ran `composer audit --locked`, and ran the metrics CLI on scratchpad fixtures.
- The full suite ran in a clean clone. All eight suites passed.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Count the entry folders and index rows | verified | 8 folders and 8 index rows |
| REQ-001 AC-2 | Parse each findings table for an empty evidence cell | verified | 77 rows, 0 empty evidence cells |
| REQ-001 AC-3 | Search each entry for its coverage line | verified | 8 of 8 state a measured figure and its command |
| REQ-002 AC-1 | Read ADR-0038 | verified | Closure rule, coverage floor, and CI gate present, with `**Decided by:** agent` |
| REQ-002 AC-2 | Search `docs/decisions-index.md` | verified | Row for ADR-0038 present |
| REQ-003 AC-1 | Count the table rows in the doc | verified | 8 component rows with coverage and counts by severity |
| REQ-003 AC-2 | Run `docs-check.mjs check` | verified | Exit 0, 46 files |

## Finding re-verification

| Finding | Verdict | Observation |
|---------|---------|-------------|
| PHP-01 | confirmed | `composer audit --locked` exits 1 with 26 advisories |
| PY-01, TS-01 | confirmed | A foreign `Host` header gets 200 with user data |
| PY-02, PY-03 | confirmed | Misnamed or incomplete version packages drop with no log |
| PY-04 | confirmed | The isolation test passes a planted cross-version import |
| JAVA-01 | confirmed | An overflowing version path returns 500 |
| VSM-01 to VSM-03 | confirmed | Fixtures reproduce each case. Live data is unaffected |

The verifier rated PY-04 and VSM-03 as low, and VSM-02 as engineering rather than security. The entries keep the filed ratings. Each improvement row checks the rating again under ADR-0038.
