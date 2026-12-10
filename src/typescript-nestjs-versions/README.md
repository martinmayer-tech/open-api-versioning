# typescript-nestjs-versions

A NestJS prototype that serves two major API versions of one users contract side by side. Each version lives in its own module folder. The app finds each folder by naming convention.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
src/
  main.ts                    bootstrap
  app.module.ts              AppModule.register()
  configure-app.ts           prefix api and URI versioning
  users/                     User, UserService, repository, error, filter
    users-core.module.ts     UsersCoreModule exports UserService
  versions/
    load-version-modules.ts  folder loader
    v1/                      version.module.ts, controller for /api/v1
    v2/                      version.module.ts, controller for /api/v2
test/
  unit/  api/  system/
docs/                        component docs and OpenAPI spec
```

`test/api/loading.spec.ts` covers version loading. `test/system/` holds the live process tests.

## How loading works

`src/versions/load-version-modules.ts` reads the folders named `v` plus digits. It requires each `version.module` and returns its `VersionModule`. `AppModule.register()` adds them to its `imports`. `configureApp` sets the prefix `api` and URI versioning. No central list of versions exists.

## How dependency injection works

`UsersCoreModule` provides and exports `UserService`. Each version module imports it. Each controller takes `UserService` through its constructor. Tests call `overrideProvider` to replace it. One override covers both versions.

## Add version 3

Create `src/versions/v3/version.module.ts` that exports `VersionModule`. Add a controller declared with `@Controller({ path: 'users', version: '3' })`. Make no other edit.

## Run

```bash
npm ci
npm run build && npm start
```

Set `PORT=3000` or another port in the environment to choose the port. Call `http://127.0.0.1:3000/api/v1/users/1` to read a user. Run the tests with `npx jest`. Check types with `npx tsc --noEmit`.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
