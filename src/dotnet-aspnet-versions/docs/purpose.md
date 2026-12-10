# Purpose - dotnet-aspnet-versions

The component shows how one ASP.NET Core app serves two major API versions side by side. It is the C# counterpart of `python-fastapi-versions`, `typescript-nestjs-versions`, `go-versions`, and `php-laravel-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Give each controller in namespace `Api.Versions.VN` version N through `VersionByNamespaceConvention`.
- Inject one shared `IUserService` into every version controller through the built-in container.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
