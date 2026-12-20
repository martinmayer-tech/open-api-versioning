// req-002: one-line argument errors, a read-only --check, CRLF markers, and a symlinked CLI.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { main } from '../cli.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const cliFile = path.join(repoRoot, 'src', 'version-separation-metrics', 'cli.mjs');

function runMain(argv) {
  const out = [];
  const err = [];
  const code = main(argv, { stdout: (text) => out.push(text), stderr: (text) => err.push(text) });
  return { code, stdout: out.join(''), stderr: err.join('') };
}

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'req-002-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// Writes a document that holds the fresh block between the markers, with the given line ending.
function currentDoc(t, eol) {
  const fresh = runMain([]).stdout;
  const text = ['# Comparison', '', '<!-- metrics:start -->', `${fresh}<!-- metrics:end -->`, 'After.', '']
    .join('\n').replace(/\n/g, eol);
  const file = path.join(tempDir(t), 'doc.md');
  fs.writeFileSync(file, text);
  return { file, text, fresh };
}

const ARG_CASES = [
  ['an unknown option', ['--bogus'], /bogus/],
  ['a positional argument', ['extra'], /extra/],
  ['a missing option value', ['--root'], /root/],
];

for (const [label, argv, named] of ARG_CASES) {
  test(`req-002 AC-1: ${label} prints one message line and one usage line and returns 1`, () => {
    const result = runMain(argv);
    assert.equal(result.code, 1);
    assert.equal(result.stdout, '');
    const rows = result.stderr.split('\n');
    assert.equal(rows.length, 3, result.stderr);
    assert.equal(rows[2], '');
    assert.match(rows[0], named);
    assert.match(rows[1], /^usage: node src\/version-separation-metrics\/cli\.mjs /);
    assert.doesNotMatch(result.stderr, /\n\s+at /);
  });
}

test('req-002 AC-1: running the CLI with --bogus exits 1 with no stack trace', () => {
  const run = spawnSync(process.execPath, [cliFile, '--bogus'], { cwd: repoRoot, encoding: 'utf8', timeout: 30000 });
  assert.equal(run.status, 1);
  assert.equal(run.stderr.trimEnd().split('\n').length, 2, run.stderr);
  assert.doesNotMatch(run.stderr, /TypeError|\n\s+at /);
});

test('req-002 AC-2: --check with --write returns 1 and leaves the document unchanged', (t) => {
  const { file } = currentDoc(t, '\n');
  const stale = fs.readFileSync(file, 'utf8').replace('| 1 |', '| 9 |');
  fs.writeFileSync(file, stale);
  const result = runMain(['--check', '--write', '--doc', file]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /--check.*--write/);
  assert.equal(fs.readFileSync(file, 'utf8'), stale);
});

test('req-002 AC-3: a current CRLF document passes --check', (t) => {
  const { file } = currentDoc(t, '\r\n');
  const result = runMain(['--check', '--doc', file]);
  assert.equal(result.stderr, '');
  assert.equal(result.code, 0);
});

test('req-002 AC-3: a stale CRLF document fails --check', (t) => {
  const { file, text } = currentDoc(t, '\r\n');
  fs.writeFileSync(file, text.replace('| 1 |', '| 9 |'));
  const result = runMain(['--check', '--doc', file]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /stale from block line 3/);
});

test('req-002 AC-3: --write keeps CRLF line endings in a CRLF document', (t) => {
  const { file, text } = currentDoc(t, '\r\n');
  fs.writeFileSync(file, text.replace('| 1 |', '| 9 |'));
  assert.equal(runMain(['--write', '--doc', file]).code, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), text);
});

test('req-002 AC-3: --write still replaces the block in an LF document', (t) => {
  const { file, text } = currentDoc(t, '\n');
  fs.writeFileSync(file, text.replace('| 1 |', '| 9 |'));
  assert.equal(runMain(['--write', '--doc', file]).code, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), text);
});

test('req-002: running the CLI through a symlink prints the block', (t) => {
  const link = path.join(tempDir(t), 'cli-link.mjs');
  fs.symlinkSync(cliFile, link);
  const run = spawnSync(process.execPath, [link], { cwd: repoRoot, encoding: 'utf8', timeout: 30000 });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /^\| Place \| Prototype \|/);
});

test('req-002: --write refuses a document that is a symlink and leaves its target unchanged', (t) => {
  const { file } = currentDoc(t, '\n');
  const stale = fs.readFileSync(file, 'utf8').replace('| 1 |', '| 9 |');
  fs.writeFileSync(file, stale);
  const link = path.join(path.dirname(file), 'link.md');
  fs.symlinkSync(file, link);
  const result = runMain(['--write', '--doc', link]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /is a symlink/);
  assert.equal(fs.readFileSync(file, 'utf8'), stale);
});
