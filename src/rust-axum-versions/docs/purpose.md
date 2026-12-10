# Purpose - rust-axum-versions

The component shows how one axum app serves two major API versions side by side. It is the Rust counterpart of `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, `php-laravel-versions`, `dotnet-aspnet-versions`, and `java-spring-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Find each `src/versions/vN.rs` file in `build.rs` and nest its router under `/api/vN`.
- Pass one shared `UserService` to every version handler through `AppState`.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
