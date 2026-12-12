// req-003 drift guard: --check and --write keep the generated block of the comparison document in step with fresh output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../cli.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const realDoc = path.join(repoRoot, 'docs', 'version-separation-comparison.md');
const START = '<!-- metrics:start -->';
const END = '<!-- metrics:end -->';

const SECTION_HEADINGS = [
  'Central references',
  'Wiring size',
  'Version module size',
  'Retirement locality',
  'Add-a-version steps',
  'Guard rails',
];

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

// Makes a fresh temp directory that the test removes when it ends.
function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'req-003-drift-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// Returns the fresh CLI output for the real repo.
function freshBlock() {
  const result = runMain(['--root', repoRoot]);
  assert.equal(result.code, 0, result.stderr);
  return result.stdout;
}

// True when a line equals the heading or starts with the heading followed by a space.
function hasHeading(lines, heading) {
  return lines.some((line) => line === heading || line.startsWith(`${heading} `));
}

test('req-003 AC-1: --check on a stale block returns 1 and names the document', (t) => {
  const doc = path.join(tempDir(t), 'comparison.md');
  fs.writeFileSync(doc, `# Comparison\n${START}\nstale row\n${END}\n`);

  const result = runMain(['--root', repoRoot, '--doc', doc, '--check']);

  assert.equal(result.code, 1);
  assert.ok(result.stderr.includes(path.basename(doc)), `stderr was: ${result.stderr}`);
  assert.ok(result.stderr.includes('cli.mjs --write'), `stderr was: ${result.stderr}`);
});

test('req-003 AC-2: --write replaces only the block, and --check then returns 0', (t) => {
  const doc = path.join(tempDir(t), 'comparison.md');
  const before = '# Comparison\n\nKept text above the block.\n\n';
  const tail = '\n## Footer\n\nKept text below the block.\n';
  fs.writeFileSync(doc, `${before}${START}\nstale row\n${END}${tail}`);

  const written = runMain(['--root', repoRoot, '--doc', doc, '--write']);
  assert.equal(written.code, 0, written.stderr);

  const text = fs.readFileSync(doc, 'utf8');
  const startAt = text.indexOf(START);
  const endAt = text.indexOf(END);
  assert.ok(startAt >= 0 && endAt > startAt, 'both markers are still present in order');
  assert.equal(text.slice(0, startAt), before, 'text above the start marker is unchanged');
  assert.equal(text.slice(endAt + END.length), tail, 'text below the end marker is unchanged');
  assert.equal(
    text.slice(startAt + START.length + 1, endAt),
    freshBlock(),
    'the block between the markers is the fresh output',
  );

  const checked = runMain(['--root', repoRoot, '--doc', doc, '--check']);
  assert.equal(checked.code, 0, checked.stderr);
  assert.equal(checked.stderr, '');
});

test('req-003 markers: --check on a document with no marker pair returns 1 and names the document', (t) => {
  const doc = path.join(tempDir(t), 'comparison.md');
  fs.writeFileSync(doc, '# Comparison\n\nNo generated block here.\n');

  const result = runMain(['--root', repoRoot, '--doc', doc, '--check']);

  assert.equal(result.code, 1);
  assert.ok(result.stderr.includes(path.basename(doc)), `stderr was: ${result.stderr}`);
});

test('req-002 AC-3: the real comparison document passes --check and holds the ranking, criteria, and limits headings', () => {
  assert.ok(fs.existsSync(realDoc), `missing comparison document: ${realDoc}`);

  const checked = runMain(['--root', repoRoot, '--check']);
  assert.equal(checked.code, 0, checked.stderr);
  assert.equal(checked.stderr, '');

  const lines = fs.readFileSync(realDoc, 'utf8').split('\n');
  assert.ok(hasHeading(lines, '## Ranking'), 'missing heading: ## Ranking');
  assert.ok(hasHeading(lines, '## Recommendation'), 'missing heading: ## Recommendation');
  assert.ok(hasHeading(lines, '## Limits of the method'), 'missing heading: ## Limits of the method');
  for (const name of SECTION_HEADINGS) {
    assert.ok(hasHeading(lines, `### ${name}`), `missing heading: ### ${name}`);
  }
});
