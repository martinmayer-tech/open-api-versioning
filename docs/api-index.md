# API Index

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | /api/v1/users/{id} | python-fastapi-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | python-fastapi-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | typescript-nestjs-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | typescript-nestjs-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | go-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | go-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | php-laravel-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | php-laravel-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | dotnet-aspnet-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | dotnet-aspnet-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | java-spring-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | java-spring-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | rust-axum-versions | Reads a user with `id` and `name`. Deprecated | none |
| GET | /api/v2/users/{id} | rust-axum-versions | Reads a user with `id`, `givenName` and `familyName` | none |

Id rules: FastAPI, NestJS, and Go take an id from 1 to 2147483647. In Go, Laravel, ASP.NET, Spring Boot, and axum, a 400 quotes at most 64 bytes of a bad id.

Host rule: every prototype refuses any `Host` but `localhost`, `127.0.0.1`, or `[::1]` (ADR-0038). FastAPI, NestJS, Go, and ASP.NET send JSON `HOST_NOT_ALLOWED`.

## Versioning Strategy

Each app maps one version unit to each `/api/vN/` URI path. FastAPI, Go, and Spring Boot use a package. NestJS and Laravel use a folder. ASP.NET uses a namespace, and axum uses a file. Every response of a deprecated version carries `Deprecation` and `Sunset` headers (ADR-0021). `docs/version-separation-comparison.md` ranks the approaches.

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
