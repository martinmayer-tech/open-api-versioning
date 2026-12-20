# Code Quality Baseline

The code review sweep found 77 issues across the eight components. One is high: the Laravel lock file pins `symfony/*` and `guzzlehttp/guzzle` releases with 26 published advisories. Nine are medium, 40 low, and 27 info. Line coverage is 93.9% or more in seven components. Go covers all of `internal/` but 86.2% overall, because its two `main` packages count as 0%.

Each component has one backlog entry. The entry lists each finding with its evidence and a suggested fix. Roadmap rows 24 to 31 resolve the entries under ADR-0038.

## Baseline by component

The figures come from the sweep. The status column shows which entries a feature has closed. Coverage is line coverage, except Go, which reports statement coverage.

| Component | Line coverage | Tests | High | Medium | Low | Info | Entry | Status |
|---|---|---|---|---|---|---|---|---|
| `python-fastapi-versions` | 98.1% | 87 | 0 | 4 | 5 | 2 | `plan/_archive/0000036-python-fastapi-improvement-2026-12-20/feature-brief.md` | closed by ADR-0040 |
| `typescript-nestjs-versions` | 100% | 65 | 0 | 1 | 5 | 4 | `plan/_archive/0000037-typescript-nestjs-improvement-2026-12-20/feature-brief.md` | closed by ADR-0041 |
| `go-versions` | 100% of `internal/`, 86.2% overall | 40 | 0 | 0 | 4 | 5 | `plan/_archive/0000038-go-improvement-2026-12-20/feature-brief.md` | closed by ADR-0042 |
| `php-laravel-versions` | 93.9% | 59 | 1 | 0 | 5 | 3 | `plan/_archive/0000039-php-laravel-improvement-2026-12-20/feature-brief.md` | closed by ADR-0039: 100% of 90 lines, 108 tests |
| `dotnet-aspnet-versions` | 100% | 86 | 0 | 0 | 7 | 2 | `plan/_archive/0000040-dotnet-aspnet-improvement-2026-12-20/feature-brief.md` | closed by ADR-0043 |
| `java-spring-versions` | 95.1% | 107 | 0 | 1 | 3 | 5 | `plan/_archive/0000041-java-spring-improvement-2026-12-20/feature-brief.md` | closed by ADR-0044 |
| `rust-axum-versions` | 94.55% | 48 | 0 | 0 | 4 | 4 | `plan/_archive/0000042-rust-axum-improvement-2026-12-20/feature-brief.md` | closed by ADR-0045 |
| `version-separation-metrics` | 100% | 59 | 0 | 3 | 7 | 2 | `plan/_archive/0000043-metrics-tool-improvement-2026-12-20/feature-brief.md` | closed by ADR-0046 |

## Cross-cutting findings

Some findings recur in several components. Each roadmap row fixes the finding in its own component.

- Host allowlist: FastAPI, NestJS, Go, and Laravel answer 200 to a foreign `Host` header. ASP.NET Core, Spring Boot, and axum reject it with 400.
- CI cancel rule: each prototype workflow triggers on `main` and `master`. The cancel guard spares only `main`, so a `master` run has no guard.
- Stale coverage docs: `docs/test-coverage.md` in Laravel, ASP.NET Core, Spring Boot, and axum quotes figures that differ from the measured run.
- Untested entry points: FastAPI, Laravel, and the metrics CLI run their start-up code only in a child process, so coverage tools miss it. NestJS excludes `src/main.ts` from coverage, and the Go gate leaves out both `main` packages.
- Version names: FastAPI and Go mount `v01` as a second version beside `v1`.

## Quality bar

ADR-0038 sets the bar for rows 24 to 31:

- Each finding ends fixed, or accepted in the row ADR with a reason. No high finding ends accepted.
- Each fix starts with a failing test.
- Each component gates line coverage at 90% or more in CI.
- Each CI job runs the language's standard static check, with warnings as errors.
- Each HTTP prototype answers 400 to a `Host` header outside `localhost`, `127.0.0.1`, and `[::1]`.
- Each workflow triggers on `main` only.

## Method

Eight review subagents ran in one parallel batch, one per component. Each ran the component's own test suite with coverage. Each also ran its ecosystem audit tool where the component has dependencies. Each read the code, the CI workflow, and the prior security ADR. Each finding quotes code or tool output as evidence. The review edited no file under `src/`.

Two audits could not run in the sandbox. The proxy blocked the Go vulnerability database, and `cargo-audit` was absent. CI runs `govulncheck` for Go and OSV-Scanner for Rust.
