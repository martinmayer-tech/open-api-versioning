# Purpose - version-separation-metrics

The component turns the question "which prototype separates versions best?" into numbers measured from the code. It backs `docs/version-separation-comparison.md`.

## Responsibilities

- Measure six separation criteria per prototype from the code and `evidence.json`.
- Rank the prototypes by rank sum, with a stated tie-break.
- Write the generated block of the comparison document, and fail CI when that block is stale.

## Not responsible for

- Changing, building, or running any prototype.
- Timing start-up or tests at run time.

## Users

- An architect who picks a versioning approach.
- A maintainer who keeps the comparison current.
