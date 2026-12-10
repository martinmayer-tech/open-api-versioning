# Risk - python-fastapi-versions

**Overall level:** low

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A stray `vN` folder becomes a live version | low | low | Discovery needs a `v` plus digits name and a module-level `router` |
| A FastAPI release changes router mounting | low | low | Exact version pins in `pyproject.toml` |
| A dependency gains a known high CVE | low | medium | `pip-audit` runs in P3 |
| Someone exposes the app to a public network | low | medium | The README warns that no auth exists (ADR-0004) |
