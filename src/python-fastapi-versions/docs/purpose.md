# Purpose - python-fastapi-versions

The component shows how one FastAPI codebase serves two major API versions side by side. It is the first of seven language prototypes.

## Responsibilities

- Serve `GET /api/v1/users/{id}` and `GET /api/v2/users/{id}`.
- Mount each `app.api.vN` package by naming convention.
- Inject one shared `UserService` into every version.

## Not responsible for

- Authentication, rate limiting, or any write to user data.

## Users

- A developer who reads the code to learn the pattern.
- An API client that fetches a user by id.
