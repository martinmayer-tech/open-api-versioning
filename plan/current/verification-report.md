# Verification report (0000043)

## What ran

- The agent ran `src/version-separation-metrics/cli.mjs` with Node 24 from the repo root.
- Each case used a scratch copy of the evidence, the document, or a repo tree in the session scratchpad.
- No service started, so there was nothing to tear down.

## Criteria

| Criterion | Method | Outcome | Observation |
|-----------|--------|---------|-------------|
| REQ-001 AC-1 trailing slash | CLI with `sourceRoots[0]` ending in `/` | verified | Exit 0. The block matches the unslashed run byte for byte |
| REQ-001 AC-2 symlinks and outside paths | CLI with `src/../../etc`, a symlink in a walked folder, and a cited file that links outside | verified | Outside path: exit 1, names `sourceRoots[0]`. Walked symlink: block unchanged. Linked cited file: exit 1, names `wiringFiles[0].path` |
| REQ-001 AC-3 malformed manifest | CLI with `versionFolders` removed | verified | Exit 1, one line naming the id and `versionFolders` |
| REQ-002 AC-1 unknown flag | `cli.mjs --bogus` | verified | Exit 1, one error line and the usage line |
| REQ-002 AC-2 check and write | `cli.mjs --check --write` | verified | Exit 1, one error line and the usage line |
| REQ-002 AC-3 CRLF document | `--check --doc` on a CRLF copy | verified | Exit 0 |
| REQ-003 AC-1 guards cited | Read each guard cite from `evidence.json`, run `--check` | verified | Six prototypes cite all three guards. Laravel cites `newVersion` only. `--check` exits 0 on the real document |
| REQ-003 AC-2 ranges in bounds | `--check` on the repo, which runs the range check | verified | Exit 0. No range ends past its file |
| REQ-004 AC-1 exact pin | Read the workflow step | verified | The job fails unless the Node major equals 24 |

## Security fixes observed

- `--write --doc` on a symlink exits 1, and the target file stays byte-identical.
- A cited wiring file that links outside the root exits 1.
