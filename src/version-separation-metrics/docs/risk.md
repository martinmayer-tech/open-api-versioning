# Risk - version-separation-metrics

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|------------|--------|-----------|
| R-001 | A manual fact in `evidence.json` goes stale while its path still exists | medium | medium | The document lists each manual fact with its citation for review |
| R-002 | The line comment filter counts a block comment body as code | medium | low | Unit tests cover each marker. The document states the limit |
| R-003 | A prototype change fails `--check` in an unrelated pull request | medium | low | The message names the document, and `--write` fixes it |
