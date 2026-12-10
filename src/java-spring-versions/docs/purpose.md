# Purpose - java-spring-versions

The component shows how one Spring Boot app serves two major API versions side by side. It is the Java counterpart of `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, `php-laravel-versions`, and `dotnet-aspnet-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Give each controller in package `apiversions.versions.vN` the prefix `/api/vN` and version N through `VersionedHandlerMapping`.
- Inject one shared `UserService` bean into every version controller through the Spring container.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
