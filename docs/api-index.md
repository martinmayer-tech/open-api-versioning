# API Index

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | /api/v1/users/{id} | python-fastapi-versions | Reads a user with `id` and `name`. Deprecated. Responses carry `Deprecation` and `Sunset` headers | none |
| GET | /api/v2/users/{id} | python-fastapi-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | typescript-nestjs-versions | Reads a user with `id` and `name`. Deprecated. Responses carry `Deprecation` and `Sunset` headers | none |
| GET | /api/v2/users/{id} | typescript-nestjs-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | go-versions | Reads a user with `id` and `name`. Deprecated. Responses carry `Deprecation` and `Sunset` headers | none |
| GET | /api/v2/users/{id} | go-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | php-laravel-versions | Reads a user with `id` and `name`. Deprecated. Responses carry `Deprecation` and `Sunset` headers | none |
| GET | /api/v2/users/{id} | php-laravel-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | dotnet-aspnet-versions | Reads a user with `id` and `name` | none |
| GET | /api/v2/users/{id} | dotnet-aspnet-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | java-spring-versions | Reads a user with `id` and `name` | none |
| GET | /api/v2/users/{id} | java-spring-versions | Reads a user with `id`, `givenName` and `familyName` | none |
| GET | /api/v1/users/{id} | rust-axum-versions | Reads a user with `id` and `name` | none |
| GET | /api/v2/users/{id} | rust-axum-versions | Reads a user with `id`, `givenName` and `familyName` | none |

## Versioning Strategy

URI versioning. The FastAPI app serves each `app.api.vN` package at `/api/vN/`. The NestJS app serves each `src/versions/vN` folder at the same path. The Go binary serves each `internal/versions/vN` package at the same path. The Laravel app serves each `app/Versions/VN` folder at the same path. The ASP.NET Core app serves each `Api.Versions.VN` namespace at the same path. The Spring Boot app serves each `apiversions.versions.vN` package at the same path. The axum app serves each `src/versions/vN.rs` file at the same path.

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
