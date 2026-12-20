---
title: "North Star"
status: "achieved"
speed: "fast"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Create a series of rapid prototypes in various programming languages. Each one demonstrates a way to run major API versions in parallel in the same codebase. Ideally by injection and convention to avoid tight coupling. Use various frameworks and approaches to avoid holding code for different versions in the same file. Follow best practices for the coding standards. Keep logic to the minimum needed for the planned functionality.

Extension (2026-12-10): resolve every open backlog item. Backlog 0000008 asks each prototype to mark a retiring version with `Deprecation` and `Sunset` response headers.

Extension (2026-12-10, second): resolve the security backlog. The human asked: "Goal the security backlog". Backlog entries 0000017 to 0000023 hold the open findings from each prototype's security review.

Extension (2026-12-12, third): compare the seven prototypes. Advise which one separates versions best and most cleanly, and so is easiest to maintain and govern. Base the ranking on evidence from the code, the tests, and the ADRs. Deliver the comparison as a document in the repo and as a downloadable report.

Extension (2026-12-20, fourth): run a code improvement exercise across the repo. The human asked: "Go on a code improvement exercise for your next north star. Ensure engineering excellence and unit test coverage and pay attention to great security throughout. Use as many subagents as possible." The speed moves to `fast`, so each phase dispatches its subagents in parallel batches.

## Limits

- Do not end the turn while a `planned` or `active` roadmap row remains.

## Quality bar

Prove logic with unit and API system tests.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
