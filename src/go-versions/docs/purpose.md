# Purpose - go-versions

The component shows how one Go binary serves two major API versions side by side. It is the Go counterpart of `python-fastapi-versions` and `typescript-nestjs-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Register each `internal/versions/vN` package through `versions.Register` in `init()`.
- Pass one shared `users.Service` to every version factory.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
