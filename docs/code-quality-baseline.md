# Code Quality Baseline

The code review sweep found 77 issues across the eight components. One is high: the Laravel lock file holds symfony and guzzle releases with 26 published advisories. Nine are medium, 40 low, and 27 info. Every component already measures at or above 93% line coverage.

Each component has one backlog entry with the full findings, their evidence, and a suggested fix. Roadmap rows 24 to 31 resolve the entries under ADR-0038.

## Baseline by component

Coverage is line coverage, except Go, which reports statement coverage.

| Component | Line coverage | Tests | High | Medium | Low | Info | Entry |
|---|---|---|---|---|---|---|---|
| `python-fastapi-versions` | 98.1% | 87 | 0 | 4 | 5 | 2 | `plan/backlog/0000044-python-fastapi-review/` |
| `typescript-nestjs-versions` | 100% | 65 | 0 | 1 | 5 | 4 | `plan/backlog/0000045-typescript-nestjs-review/` |
| `go-versions` | 100% of `internal/`, 86.2% overall | 40 | 0 | 0 | 4 | 5 | `plan/backlog/0000046-go-review/` |
| `php-laravel-versions` | 93.9% | 59 | 1 | 0 | 5 | 3 | `plan/backlog/0000047-php-laravel-review/` |
| `dotnet-aspnet-versions` | 100% | 86 | 0 | 0 | 7 | 2 | `plan/backlog/0000048-dotnet-aspnet-review/` |
| `java-spring-versions` | 95.1% | 107 | 0 | 1 | 3 | 5 | `plan/backlog/0000049-java-spring-review/` |
| `rust-axum-versions` | 94.55% | 48 | 0 | 0 | 4 | 4 | `plan/backlog/0000050-rust-axum-review/` |
| `version-separation-metrics` | 100% | 59 | 0 | 3 | 7 | 2 | `plan/backlog/0000051-version-separation-metrics-review/` |

## Cross-cutting findings

Some findings recur in several components. Each row fixes its own copy.

- Host allowlist: FastAPI, NestJS, and Go answer 200 to a foreign `Host` header. Laravel has no check either. ASP.NET Core and axum already reject it.
- CI cancel rule: each prototype workflow triggers on `main` and `master`, but only `main` runs are safe from cancellation.
- Stale coverage docs: `docs/test-coverage.md` in Laravel, ASP.NET Core, Spring Boot, and axum quotes old figures.
- Untested entry points: the start-up code of most components runs only in a child process or not at all, so coverage tools miss it.
- Version names: FastAPI and Go accept `v01` beside `v1`.

## Quality bar

ADR-0038 sets the bar for rows 24 to 31:

- Each finding ends fixed, or accepted in the row ADR with a reason. No high finding ends accepted.
- Each fix starts with a failing test.
- Each component gates line coverage at 90% or more in CI.
- Each HTTP prototype rejects a `Host` header outside `localhost`, `127.0.0.1`, and `[::1]`.
- Each workflow triggers on `main` only.

## Method

Eight review subagents ran in one parallel batch, one per component. Each ran the component's own suite with coverage and its ecosystem audit tool. Each also read the code, the CI workflow, and the prior security ADR. Each finding quotes code or tool output as evidence. The review edited no file under `src/`.

Two audits could not run in the sandbox. The proxy blocked the Go vulnerability database, and `cargo-audit` was absent. CI still runs OSV-Scanner for both.
