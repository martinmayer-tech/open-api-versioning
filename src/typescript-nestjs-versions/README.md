# typescript-nestjs-versions

A NestJS prototype that serves two major API versions of one users contract side by side. Each version lives in its own module folder. The app finds each folder by its name.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
src/
  main.ts                    bootstrap, exit code 1 on failure
  listen-address.ts          127.0.0.1 and a checked PORT
  host-rule.ts               loopback Host allowlist
  app.module.ts              AppModule.register()
  configure-app.ts           prefix api, URI versioning, headers, and the host rule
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

`src/versions/load-version-modules.ts` reads the folders under `src/versions` and sorts them by number. It requires each `version.module` and returns its `VersionModule`. `AppModule.register()` adds them to its `imports`. `configureApp` sets the prefix `api` and URI versioning. No central list of versions exists.

Start-up stops with a `VersionFolderError` that names the folder in these cases (ADR-0041):

- a folder name other than `v` plus a positive number with no leading zero, such as `v01` or `beta`
- a folder with no `version.module`
- a module with no `VersionModule` class
- a `RETIREMENT` that isn't a `Retirement`
- a symbolic link under `src/versions`

An empty versions folder also stops start-up.

## How dependency injection works

`UsersCoreModule` provides and exports `UserService`. Each version module imports it. Each controller takes `UserService` through its constructor. A test can call `overrideProvider` to replace the service for both versions at once.

## How version retirement works

To retire a version, export `RETIREMENT` from its `version.module.ts`. The value is a `Retirement` from `src/versions/retirement.ts` that holds the deprecation and sunset dates. `loadRetirements()` reads each export. `configureApp` then registers one Express middleware before the routes. The middleware adds `Deprecation` and `Sunset` to every response under that version's path, errors included. The app keeps serving the version after the sunset. `src/versions/v1/version.module.ts` declares v1's dates (ADR-0021, ADR-0023).

## How the host rule works

The same middleware refuses a request unless it carries exactly one `Host` header with an allowed name. The allowed names are `localhost`, `127.0.0.1`, and `[::1]` in any letter case, with an optional port from 1 to 65535. It also refuses an absolute-form target such as `http://host/path`, which carries its own authority. A refused request gets 400 with the `HOST_NOT_ALLOWED` error body, `nosniff`, and any retirement headers. Node keeps only the first `Host` header in `req.headers`, so `src/host-rule.ts` counts them in `req.rawHeaders` (ADR-0041).

## Add version 3

Create `src/versions/v3/version.module.ts` that exports `VersionModule`. Declare its controller with `@Controller({ path: 'users', version: '3' })`. No other file changes.

## Run

```bash
npm ci
npm run build && npm start
```

`.npmrc` sets `ignore-scripts=true`, so `npm ci` runs no package install script. The server binds to `127.0.0.1` and listens on port 3000. Set `PORT` to a whole number from 1 to 65535 to use another port. Any other value stops start-up with exit code 1. CI runs Node 24, which `engines` names. Call `http://127.0.0.1:3000/api/v1/users/1` to read a user. Run the tests with `npm test`. Check types with `npm run typecheck`.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
