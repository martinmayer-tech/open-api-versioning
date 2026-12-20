# Component Registry

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| [python-fastapi-versions](../src/python-fastapi-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one FastAPI app. v1 carries retirement headers. It starts only on loopback (ADR-0030), and the app refuses a foreign `Host` (ADR-0040) | active |
| [typescript-nestjs-versions](../src/typescript-nestjs-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one NestJS app. v1 carries retirement headers. Its install runs no package script (ADR-0031), and the app refuses a foreign `Host` (ADR-0041) | active |
| [go-versions](../src/go-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one Go binary. v1 carries retirement headers. It listens only on loopback (ADR-0032) and refuses a foreign `Host` (ADR-0042) | active |
| [php-laravel-versions](../src/php-laravel-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one Laravel app. v1 carries retirement headers. `artisan serve` binds only loopback (ADR-0033), and the app refuses a foreign `Host` (ADR-0039) | active |
| [dotnet-aspnet-versions](../src/dotnet-aspnet-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one ASP.NET Core app. v1 carries retirement headers. It listens and answers only on loopback (ADR-0034), and start-up checks each version (ADR-0043) | active |
| [java-spring-versions](../src/java-spring-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one Spring Boot app. v1 carries retirement headers. It answers only on loopback (ADR-0035), and start-up checks each version package (ADR-0044) | active |
| [rust-axum-versions](../src/rust-axum-versions/docs/purpose.md) | microservice | Serves the users contract in v1 and v2 from one axum app. v1 carries retirement headers. It listens and answers only on loopback (ADR-0036, ADR-0045) | active |
| [version-separation-metrics](../src/version-separation-metrics/docs/purpose.md) | component-pack | Measures how each prototype separates versions, ranks the seven, and checks `docs/version-separation-comparison.md` in CI (ADR-0046) | active |
