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

`httpx2` replaces `httpx` (ADR-0005). `pyproject.toml` pins each direct version.

## Locks

| File | Holds | Used by |
|------|-------|---------|
| `requirements.lock` | The runtime packages, each with its hashes | A runtime-only install |
| `requirements-dev.lock` | The runtime and test packages, each with its hashes | The README run steps and the CI `test` job |

`pip-compile --generate-hashes` writes both files from `pyproject.toml`. Install them with `pip install --require-hashes -r`. The CI `scan` job runs OSV-Scanner on both (ADR-0030).
