// REGRESSION-CANDIDATE: covers the CLI block on the repo, the node system run, and the exit code for a missing cited path, tagged for human review
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { main } from '../cli.mjs';
import { loadEvidence } from '../measure.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const cliFile = path.join(repoRoot, 'src', 'version-separation-metrics', 'cli.mjs');
const evidenceFile = path.join(repoRoot, 'src', 'version-separation-metrics', 'evidence.json');

const HEADER = '| Place | Prototype | Central refs | Wiring lines | v2 module lines | Retirement outside v1 | Add-a-version steps | Missing guards | Rank sum |';
const SEPARATOR = '|---|---|---|---|---|---|---|---|---|';

// Calls main with argv and collects what it writes to each stream.
function runMain(argv) {
  const out = [];
  const err = [];
  const code = main(argv, {
    stdout: (text) => out.push(text),
    stderr: (text) => err.push(text),
  });
  return { code, stdout: out.join(''), stderr: err.join('') };
}

// Checks the header and separator of a block and returns its data rows.
function dataRowsOf(text) {
  assert.ok(text.endsWith('\n'), 'block ends with a newline');
  const lines = text.slice(0, -1).split('\n');
  assert.equal(lines[0], HEADER);
  assert.equal(lines[1], SEPARATOR);
  return lines.slice(2);
}

// Reads the prototype id from a data row, such as "| 1 | `a` | ...".
function idOfRow(row) {
  return row.split('|')[2].trim().replace(/^`|`$/g, '');
}

test('req-001 AC-1: main with no mode flag prints one metrics row per prototype in the repo and returns 0', () => {
  const started = performance.now();
  const result = runMain([]);
  const elapsed = performance.now() - started;

  assert.equal(result.code, 0);
  assert.equal(result.stderr, '');
  const rows = dataRowsOf(result.stdout);
  assert.equal(rows.length, 7);
  const expectedIds = loadEvidence(evidenceFile).map((entry) => entry.id).sort();
  assert.deepEqual(rows.map(idOfRow).sort(), expectedIds);
  assert.ok(elapsed < 2000, `main took ${elapsed} ms, limit 2000 ms`);
});

test('req-001 AC-1: running the CLI file with node prints seven metrics rows from the repo root and exits 0', () => {
  const run = spawnSync(process.execPath, [cliFile], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 30000,
  });

  assert.equal(run.error, undefined);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(dataRowsOf(run.stdout).length, 7);
});

test('req-001 AC-3: main names the missing cited path on stderr and returns 1', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'req-001-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  // The fixture tree has every cited path except the retirement file.
  for (const rel of ['proto/src/V1/a.ts', 'proto/src/V2/b.ts', 'proto/src/app.ts']) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), 'export const value = 1;\n');
  }
  const missingPath = 'proto/src/V1/Retirement.ts';
  const manifest = {
    prototypes: [{
      id: 'fixture-proto',
      root: 'proto',
      sourceRoots: ['proto/src'],
      versionFolders: { v1: 'proto/src/V1', v2: 'proto/src/V2' },
      wiringFiles: [{ path: 'proto/src/app.ts' }],
      retirementFile: missingPath,
      addVersion: [{ step: 'Add a version folder', cite: 'proto/src/app.ts' }],
      guards: { newVersion: null, isolation: null, badName: null },
    }],
  };
  const manifestFile = path.join(dir, 'evidence.json');
  fs.writeFileSync(manifestFile, JSON.stringify(manifest));

  const result = runMain(['--root', dir, '--evidence', manifestFile]);

  assert.equal(result.code, 1);
  assert.ok(result.stderr.includes(missingPath), `stderr was: ${result.stderr}`);
});
