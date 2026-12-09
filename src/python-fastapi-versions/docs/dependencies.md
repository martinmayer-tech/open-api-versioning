# Dependencies - python-fastapi-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

| Library | Version |
|---------|---------|
| `fastapi` | 0.166.0 |
| `uvicorn` | 0.56.0 |

## Development libraries

| Library | Version |
|---------|---------|
| `pytest` | 9.2.0 |
| `pytest-cov` | 7.1.0 |
| `httpx2` | 2.18.1 |

`httpx2` replaces `httpx` (ADR-0005). `pyproject.toml` and `requirements.lock` pin each version.
