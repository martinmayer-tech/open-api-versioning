# Purpose - typescript-nestjs-versions

The component shows how one NestJS codebase serves two major API versions side by side. It is the NestJS counterpart of `python-fastapi-versions`.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Load each `src/versions/vN` module by folder convention.
- Inject one shared `UserService` into every version.

## Not responsible for

- Authentication and rate limiting.
- Any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
