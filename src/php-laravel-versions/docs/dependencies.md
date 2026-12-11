# Dependencies - php-laravel-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

- `laravel/framework` 13.46.0. It supplies the routing, the container, and the exception rendering.

## Development libraries

- `phpunit/phpunit` 12.5.48. PHPUnit 13 needs PHP 8.4, which the build host lacks (ADR-0010).

## Notes

`composer.json` requires PHP `^8.3`. `composer audit` runs in CI. CI installs the newest PHP 8.3 patch and Composer 2.11.4, and checks both (ADR-0033).
