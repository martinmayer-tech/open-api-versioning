# Doc manifests

Each file under `docs/` has one manifest in this folder. The manifest fixes the scope and rules of the doc.
Read the manifest before you edit a doc. `manifest.schema.json` describes each field.
A manifest with `mode: starter` reports breaches as warnings. Rewrite the doc, then remove that key.

## Docs

- `docs/adr/`: one decision record per file. Manifest: `adr.yml`.
- `docs/component-registry.md`: the living doc of that name. Manifest: `component-registry.md.yml`.
- `docs/dependency-graph.md`: the living doc of that name. Manifest: `dependency-graph.md.yml`.
- `docs/architecture-overview.md`: the living doc of that name. Manifest: `architecture-overview.md.yml`.
- `docs/decisions-index.md`: the living doc of that name. Manifest: `decisions-index.md.yml`.
- `docs/api-index.md`: the living doc of that name. Manifest: `api-index.md.yml`.
- `docs/version-separation-comparison.md`: the ranked comparison of the prototypes. Manifest: `version-separation-comparison.md.yml`.
- `docs/code-quality-baseline.md`: coverage and review finding counts for each component. Manifest: `code-quality-baseline.md.yml`.
