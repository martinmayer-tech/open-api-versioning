# php-laravel-versions

A Laravel prototype that serves two major API versions of one users contract side by side. Each version lives in its own folder. A service provider loads each folder by name.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
app/
  Providers/
    AppServiceProvider.php       binds UserService to SeedUserService
    VersionServiceProvider.php   loads each Versions/VN/routes.php and retirement.php
  Console/
    ServeCommand.php             serve command that refuses a host that is not loopback
    LoopbackHost.php             the loopback rule behind the serve command
  Http/
    AddRetirementHeaders.php     global middleware for the retirement headers
    SecurityHeaders.php          sets nosniff and drops X-Powered-By on every response
    TrustedHost.php              answers 400 to a Host header outside the loopback names
  Users/                         User, UserService, SeedUserService, UserId and the error classes
  Versions/
    Retirement.php               deprecation and sunset times
    RetiringVersions.php         retiring versions by path prefix
    V1/                          routes.php, retirement.php and UserController for /api/v1
    V2/                          routes.php and UserController for /api/v2
bootstrap/
  app.php                        Application::configure
  providers.php                  lists the two providers
public/
  index.php                      front controller
storage/                         Laravel runtime folders
tests/
  Unit/                          id parser, seed, error bodies, folder rule, host rule, CI pins
  Feature/                       per-version contract, container, version loading, hardening, serve guard
  System/                        live server and child-process serve tests
docs/                            component docs and openapi-spec.yaml
artisan
composer.json
phpunit.xml
```

## How loading works

`VersionServiceProvider` lists the folders under `app/Versions/` whose name matches `^V[0-9]+$` and that hold a `routes.php`. It loads each file inside `Route::prefix('api/vN')`. `AppServiceProvider` binds the `UserService` interface to `SeedUserService` as a singleton. Each controller takes `UserService` by method injection. A test can swap it with `$this->app->instance()`.

## How version retirement works

To retire a version, add `retirement.php` to its folder. The file returns an `App\Versions\Retirement` that holds the deprecation and sunset times. `VersionServiceProvider` reads each file and binds the `RetiringVersions` map. The global middleware `AddRetirementHeaders` then adds `Deprecation` and `Sunset` to every response under `/api/vN/`, errors included. The app keeps serving the version after the sunset. `app/Versions/V1/retirement.php` declares v1's dates (ADR-0021, ADR-0025).

## Install

```bash
composer install
```

## Run

```bash
php artisan serve
```

The command refuses a host that is not loopback, such as `--host=0.0.0.0`, and exits with status 2.

Or use the built-in PHP server. It bypasses the host check, so keep it on `127.0.0.1`:

```bash
php -S 127.0.0.1:8000 -t public
```

Call `http://127.0.0.1:8000/api/v1/users/1` to read a user.

## Test

```bash
vendor/bin/phpunit
```

## Add a version

1. Create `app/Versions/VN/routes.php` with a `Route::get('users/{id}', ...)` line.
2. Create a controller in the namespace `App\Versions\VN`.

No other file changes. The provider mounts the routes at `/api/vN/` on the next boot.

See `docs/purpose.md` and `docs/interface-contract.md` for the contract.
