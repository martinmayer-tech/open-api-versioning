# Test Coverage - typescript-nestjs-versions

**Line coverage of `src/`:** 100% (50 tests, P2 full suite run)

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `test/unit` | unit | `UserService`, `Retirement`, the error filter, and the loader |
| `test/api` | API | v1 and v2 endpoints, the retirement headers, core wiring, and version loading through `supertest` |
| `test/system` | system | A live server over real HTTP, including the NFR-001 p95 latency check |

## Target

90% line coverage or more for `src/`. Run `npm run test:cov` to measure it.
