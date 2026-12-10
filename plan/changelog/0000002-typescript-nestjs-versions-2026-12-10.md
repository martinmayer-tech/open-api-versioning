# Changelog (0000002-typescript-nestjs-versions, 10 Dec 2026)

**Feature:** TypeScript NestJS versions prototype
**Version:** 0.2.0
**PR:** [#2](https://github.com/martinmayer-tech/open-api-versioning/pull/2). The north-star skill sets the link in its post-merge commit.

## What changed

- New component `src/typescript-nestjs-versions/`: a NestJS app that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- `src/versions/load-version-modules.ts` loads each `src/versions/vN/version.module` by folder name. `AppModule.register()` imports the result, and NestJS URI versioning routes each request.
- `UsersCoreModule` exports one `UserService`. Each version controller receives it by constructor injection.
- Unit, in-process API, and live server tests. A GitHub Actions job runs the typecheck, a runtime audit, and the tests with a 90% coverage gate.
- ADRs 0006 and 0007. Living docs now list both components.

## Why

The north star asks for prototypes in several languages that run major API versions in parallel by injection and convention. This prototype brings the shared users contract to NestJS.

## Deviations

- NestJS 12 ships as ESM only, so Jest compiles `@nestjs` packages with SWC (ADR-0006 revision).
- Each implementation subagent ran the test-writer, implementer, and refactor steps together.
- One fresh-context review covered the component in place of a per-requirement improvement loop.

## Validation results

- 54 tests pass across both components in a clean clone. NestJS line coverage of `src/` is 100%.
- `tsc --noEmit` passes. The runtime audit finds no vulnerability.
- Live HTTP checks verified all 9 acceptance criteria.
- Security review: no critical or high finding.

## Skipped phases

None.
