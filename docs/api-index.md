# API Index

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | /api/v1/users/{id} | python-fastapi-versions | Reads a user with `id` and `name`. Deprecated. Takes an id from 1 to 2147483647 | none |
| GET | /api/v2/users/{id} | python-fastapi-versions | Reads a user with `id`, `givenName` and `familyName`. Takes an id from 1 to 2147483647 | none |
| GET | /api/v1/users/{id} | typescript-nestjs-versions | Reads a user with `id` and `name`. Deprecated. Takes an id from 1 to 2147483647 | none |
| GET | /api/v2/users/{id} | typescript-nestjs-versions | Reads a user with `id`, `givenName` and `familyName`. Takes an id from 1 to 2147483647 | none |
| GET | /api/v1/users/{id} | go-versions | Reads a user with `id` and `name`. Deprecated. A bad id gets a 400 that quotes at most 64 bytes | none |
| GET | /api/v2/users/{id} | go-versions | Reads a user with `id`, `givenName` and `familyName`. A bad id gets a 400 that quotes at most 64 bytes | none |
| GET | /api/v1/users/{id} | php-laravel-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | php-laravel-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | dotnet-aspnet-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | dotnet-aspnet-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | java-spring-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | java-spring-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | rust-axum-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | rust-axum-versions | Reads a user with `id`, `givenName` and `familyName` | none |

## Versioning Strategy

URI versioning. Each app maps one version unit to each `/api/vN/` path. FastAPI, Go, and Spring Boot use a package. NestJS and Laravel use a folder. ASP.NET Core uses a namespace, and axum uses a file. Every response of a deprecated version carries `Deprecation` and `Sunset` headers (ADR-0021).

## Full Specifications

| Component | OpenAPI Spec |
|-----------|-------------|
| python-fastapi-versions | `src/python-fastapi-versions/docs/openapi-spec.yaml` |
| typescript-nestjs-versions | `src/typescript-nestjs-versions/docs/openapi-spec.yaml` |
| go-versions | `src/go-versions/docs/openapi-spec.yaml` |
| php-laravel-versions | `src/php-laravel-versions/docs/openapi-spec.yaml` |
| dotnet-aspnet-versions | `src/dotnet-aspnet-versions/docs/openapi-spec.yaml` |
| java-spring-versions | `src/java-spring-versions/docs/openapi-spec.yaml` |
| rust-axum-versions | `src/rust-axum-versions/docs/openapi-spec.yaml` |
