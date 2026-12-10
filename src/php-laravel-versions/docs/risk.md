# Risk - php-laravel-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stray `VN` folder with a `routes.php` file becomes a live version | low | low | The name rule needs `V` plus digits and a `routes.php` file (ADR-0010) |
| Laravel boot time per request breaches the 50 ms p95 target under the built-in server | medium | medium | The system test server runs with OPcache on |
| Laravel serves the local disk at `/storage` when no `config/` folder exists, and an empty `APP_KEY` makes its signatures forgeable | high | high | `AppServiceProvider` turns off `serve` on the local disk. `StorageRoutesTest` guards it |
| A dependency gains a known high CVE | low | medium | `composer audit` runs in P3 and in CI |
| Packagist becomes unreachable from the build host or CI | low | high | None. An install and the tests need Packagist |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
