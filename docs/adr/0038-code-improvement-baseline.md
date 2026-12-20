---
title: "ADR 0038: Code improvement by component, with one shared quality bar"
summary: "Rows 24 to 31 each resolve one review entry. Every finding ends fixed or accepted, and each component gates line coverage in CI."
status: "proposed"
component: "-"
version: "0.23.0"
---
# ADR-0038 - Code improvement by component, with one shared quality bar

**Feature:** 0000035-code-review-sweep
**Decided by:** agent
**Date:** 2026-12-20T19:04:43Z

## Context

The human asked for a code improvement exercise. It covers engineering excellence, unit test coverage, and security. Eight parallel reviews filed one backlog entry per component. ADR-0029 set the hardening baseline for the last sweep. Only the metrics tool gates coverage in CI today.

## Decision

- One roadmap row per component, rows 24 to 31. Each row picks up its review entry and checks each finding again on `main`.
- Closure rule: each finding ends fixed, or accepted in the row ADR with a reason. No finding stays open. No high finding ends accepted.
- Each fix lands test-first. A bug fix starts with a test that fails on `main`.
- Coverage floor: each component gates line coverage at 90% or more in its CI job. If a toolchain cannot measure coverage in CI, the row ADR says why and names the nearest gate.
- Each row adds the language's standard static check to CI where it is missing, such as `go vet` or `cargo clippy`, with warnings as errors.
- Each HTTP prototype answers 400 to a `Host` header outside `localhost`, `127.0.0.1`, and `[::1]`, with any port. This makes the ADR-0029 host rule apply to every prototype. Four of seven lack it today.
- Each row drops `master` from its workflow triggers, so every push run on `main` stays safe from cancellation.
- Row 27 (Laravel) runs first. Its entry holds the only high finding, 26 published advisories in the lock file.
- ADR-0004 and ADR-0029 stand. Auth and rate limits stay out of scope. The users contract stays unchanged.
- A row adds a runtime dependency only with its own ADR. A test or coverage tool goes in the dev dependency set, pinned in the lock file.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature for all findings | One PR | Eight components in one run, beyond the medium budget | Breaks the thin-slice rule |
| An 80% floor | Fewer tests to write | Leaves error paths untested in small apps | The apps are small, so 90% costs little |
| A 100% floor | No untested line | Forces tests of framework glue | Rewards test count over test value |
| Keep the host rule conditional | No change for four apps | DNS rebinding can read four local apps | The fix is small and the same in each app |
| No coverage gate | No CI change | Coverage drifts down after this exercise | Gives no lasting guard |

## Consequences

**Positive:**
- Every component meets one coverage floor and one closure rule.
- CI guards the floor after the exercise ends.

**Negative:**
- Each CI job runs a little longer with coverage on.

**Risks:**
- A finding may not hold on `main`. Each row checks it again and records the result.

## Related ADRs

- ADR-0004 - related-to
- ADR-0029 - related-to
