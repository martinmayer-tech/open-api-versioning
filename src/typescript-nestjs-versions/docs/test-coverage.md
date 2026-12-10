# Test Coverage - typescript-nestjs-versions

**Line coverage of `src/`:** 100% (28 tests, P2 full suite run)

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `test/unit` | unit | `UserService`, the error filter and the loader |
| `test/api` | API | v1 and v2 endpoints, core wiring and version loading through `supertest` |
| `test/system` | system | A live server over real HTTP and latency |

## Target

90% line coverage or more for `src/`. Run `npx jest --coverage` to measure it.
