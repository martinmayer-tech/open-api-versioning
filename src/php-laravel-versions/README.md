# php-laravel-versions

A Laravel prototype that serves two major API versions of one users contract side by side. Each version lives in its own folder. A service provider loads each folder by name.

> **Warning:** The prototype has no auth and no rate limiting. Run it on a local host only. Do not expose it to a public network (ADR-0004).

## Layout

```text
app/
  Providers/
    AppServiceProvider.php       binds UserService to SeedUserService
    VersionServiceProvider.php   loads each Versions/VN/routes.php
  Users/                         User, UserService, SeedUserService, UserId and the error classes
  Versions/
    V1/                          routes.php and UserController for /api/v1
    V2/                          routes.php and UserController for /api/v2
bootstrap/
  app.php                        Application::configure
  providers.php                  lists the two providers
public/
  index.php                      front controller
storage/                         Laravel runtime folders
tests/
  Unit/                          id parser, seed, error bodies, folder rule
  Feature/                       per-version contract, container, version loading
  System/                        live server tests
docs/                            component docs and openapi-spec.yaml
artisan
composer.json
phpunit.xml
```

## How loading works

`VersionServiceProvider` lists the folders under `app/Versions/` whose name matches `^V[0-9]+$` and that hold a `routes.php`. It loads each file inside `Route::prefix('api/vN')`. `AppServiceProvider` binds the `UserService` interface to `SeedUserService` as a singleton. Each controller takes `UserService` by method injection. A test can swap it with `$this->app->instance()`.

## Install

```bash
composer install
```

## Run

```bash
php artisan serve
```

Or use the built-in PHP server:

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
