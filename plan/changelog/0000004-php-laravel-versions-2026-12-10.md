# Changelog (0000004-php-laravel-versions, 10 Dec 2026)

**Feature:** PHP Laravel versions prototype
**Version:** 0.4.0
**PR:** [#5](https://github.com/martinmayer-tech/open-api-versioning/pull/5). The north-star skill sets the link in its post-merge commit.

## What changed

- New component `src/php-laravel-versions/`: one Laravel 13 app that serves `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}` side by side.
- `VersionServiceProvider` loads each `app/Versions/VN/routes.php` under the `api/vN` prefix. A new version needs only its own folder.
- `AppServiceProvider` binds the `UserService` interface to `SeedUserService`. Each version controller receives it by method injection.
- The app holds no `config/` folder. Laravel uses its framework defaults.
- Unit, feature, and live server tests. A GitHub Actions job runs `composer validate`, `composer audit`, and the tests with a 90% line coverage gate.
- ADRs 0010 and 0011. Living docs now list four components.

## Why

The north star asks for prototypes in several languages that run major API versions in parallel by injection and convention. This prototype brings the shared users contract to Laravel.

## Deviations

- The component uses PHPUnit 12.5, because PHPUnit 13 needs PHP 8.4 and the host runs PHP 8.3.
- `composer.json` uses caret ranges so `composer validate --strict` passes. `composer.lock` pins the exact versions.
- P3 turned off Laravel's local disk route at `/storage` after the security review.

## Validation results

- 104 tests pass across four components in a clean clone. Laravel line coverage of `app/` is 100.00%.
- Live HTTP checks verified 8 of 9 acceptance criteria, including a temporary `V3` folder. The container swap criterion has only a test observation.
- Security review: one high finding, fixed in P3. No other high or critical finding.
- `composer audit` finds no advisory.

## Skipped phases

None.
