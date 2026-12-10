# Purpose - php-laravel-versions

The component shows how one Laravel app serves two major API versions side by side. It is the PHP counterpart of `python-fastapi-versions`, `typescript-nestjs-versions`, and `go-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Load each `app/Versions/VN/routes.php` through `VersionServiceProvider` under `api/vN`.
- Bind one shared `UserService` to every version controller through the container.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
