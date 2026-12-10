# API Index

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | /api/v1/users/{id} | python-fastapi-versions | Reads a user with `id` and `name` | none |
| GET | /api/v2/users/{id} | python-fastapi-versions | Reads a user with `id`, `givenName` and `familyName` | none |

## Versioning Strategy

URI versioning. Each `app.api.vN` package serves `/api/vN/`.

## Full Specifications

| Component | OpenAPI Spec |
|-----------|-------------|
| python-fastapi-versions | `src/python-fastapi-versions/docs/openapi-spec.yaml` |
