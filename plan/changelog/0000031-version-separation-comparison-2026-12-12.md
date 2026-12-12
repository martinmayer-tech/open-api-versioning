# Changelog (0000031-version-separation-comparison, 12 Dec 2026)

**Feature:** Version separation comparison
**Version:** 0.22.0
**PR:** [#26](https://github.com/martinmayer-tech/open-api-versioning/pull/26). The north-star skill sets the link in its post-merge commit

## What changed

- A new component, `version-separation-metrics`, measures six separation criteria per prototype from the code and a cited manifest, `evidence.json`.
- `rank.mjs` ranks the seven by summed criterion ranks, with a stated tie-break.
- `docs/version-separation-comparison.md` holds the generated ranking, the cited evidence per criterion, and one recommendation: the FastAPI pattern.
- A CI job runs the tool tests with a 90% line gate and fails when the document's table differs from fresh output.
- ADR-0037 records the method. `product.yml` now lists `rust-axum-versions` and the new component.

## Why

The third north-star extension asks which prototype separates versions best and is easiest to maintain and govern. It asks for evidence from the code, the tests, and the ADRs.

## Deviations

- The comment filter counts `#[` attribute lines as code. A P2 rework added the rule.
- The CI image ships Node 24, so the job checks for Node 22 or later and uses no setup action.
- `product.yml` lacked the `rust-axum-versions` entry. The run adds it.

## Validation results

- All seven prototype suites and 59 tool tests pass in a clean clone. Line coverage of the tool is 100%.
- The CLI verified 9 of 9 acceptance criteria.
- Security review: 3 low findings. None above low.

## Skipped phases

None.
