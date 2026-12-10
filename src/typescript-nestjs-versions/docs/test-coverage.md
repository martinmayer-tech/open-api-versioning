# Test Coverage - typescript-nestjs-versions

**Line coverage of `src/`:** 100% (65 tests, P2 full suite run)

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `test/unit` | unit | `UserService`, `Retirement`, the error filter, the loader, and the install and workflow settings |
| `test/api` | API | v1 and v2 endpoints, the retirement and security headers, id bounds, core wiring, and version loading through `supertest` |
| `test/system` | system | A live server over real HTTP, including the NFR-001 p95 latency check |

## Target

90% line coverage or more for `src/`. Run `npm run test:cov` to measure it.
