# Risk - python-fastapi-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stray `vN` folder becomes a live version | low | low | Discovery needs a package named `v` plus digits that exports an `APIRouter` as `router` |
| A FastAPI release changes router mounting | low | low | Exact version pins in `pyproject.toml` |
| A dependency gains a known high CVE | low | medium | The CI `scan` job runs OSV-Scanner on both locks |
| Someone exposes the app to a public network | low | medium | `python -m app` refuses a non-loopback `HOST`. A direct `uvicorn` call skips the check (ADR-0030) |
| A package changes on the index | low | medium | CI installs the locks with `--require-hashes` |
