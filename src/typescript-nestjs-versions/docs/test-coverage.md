# Test Coverage - typescript-nestjs-versions

**Line coverage of `src/`:** 100%, branch coverage 100% (160 tests, P2 full suite run). `src/main.ts` stays out of the count. `src/listen-address.ts` holds its logic and has its own tests.

## Test files

| Folder | Level | Covers |
|--------|-------|--------|
| `test/unit` | unit | `UserService`, `Retirement`, the error filter, the loader, the host rule, the middleware, the listen address, and the install, toolchain, and workflow settings |
| `test/api` | API | v1 and v2 endpoints, the retirement and security headers, id bounds, core wiring, version loading, and the host rule through `supertest` and a raw socket |
| `test/system` | system | A live server over real HTTP, including the NFR-001 p95 latency check |

## Target

90% line coverage or more for `src/`. Run `npm run test:cov` to measure it.
