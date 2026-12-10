# typescript-nestjs-versions

A NestJS prototype that serves two major API versions of one users contract side by side. Each version lives in its own module folder. The app finds each folder by its name.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
src/
  main.ts                    bootstrap
  app.module.ts              AppModule.register()
  configure-app.ts           prefix api, URI versioning, retirement and security headers
  users/                     user, UserService, in-memory repository, id pipe, not-found error and filter
    users-core.module.ts     UsersCoreModule exports UserService
  versions/
    load-version-modules.ts  folder loader and RETIREMENT reader
    retirement.ts            Retirement: deprecation and sunset times
    v1/                      version.module.ts, controller and DTO for /api/v1
    v2/                      version.module.ts, controller and DTO for /api/v2
test/
  unit/  api/  system/
docs/                        component docs and openapi-spec.yaml
```

`test/api/loading.spec.ts` covers version loading. `test/system/` holds the live process tests.

## How loading works

`src/versions/load-version-modules.ts` reads the folders named `v` plus digits. It sorts them by number, requires each `version.module`, and returns its `VersionModule`. `AppModule.register()` adds them to its `imports`. `configureApp` sets the prefix `api` and URI versioning. No central list of versions exists.

## How dependency injection works

`UsersCoreModule` provides and exports `UserService`. Each version module imports it. Each controller takes `UserService` through its constructor. A test can call `overrideProvider` to replace the service for both versions at once.

## How version retirement works

To retire a version, export `RETIREMENT` from its `version.module.ts`. The value is a `Retirement` from `src/versions/retirement.ts` that holds the deprecation and sunset dates. `loadRetirements()` reads each export. `configureApp` then registers one Express middleware before the routes. The middleware adds `Deprecation` and `Sunset` to every response under that version's path, errors included. The app keeps serving the version after the sunset. `src/versions/v1/version.module.ts` declares v1's dates (ADR-0021, ADR-0023).

## Add version 3

Create `src/versions/v3/version.module.ts` that exports `VersionModule`. Declare its controller with `@Controller({ path: 'users', version: '3' })`. No other file changes.

## Run

```bash
npm ci
npm run build && npm start
```

`.npmrc` sets `ignore-scripts=true`, so `npm ci` runs no package install script. The server binds to `127.0.0.1` and listens on port 3000. Set `PORT` to use another port. Call `http://127.0.0.1:3000/api/v1/users/1` to read a user. Run the tests with `npm test`. Check types with `npm run typecheck`.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
