// req-003 AC-3: the CI workflow for the metrics tool triggers on main, runs the tests and --check, and pins its runner and actions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const workflowFile = path.join(repoRoot, '.github', 'workflows', 'version-separation-metrics.yml');

// Reads the workflow text, failing with a clear message when the file is absent.
function readWorkflow() {
  assert.ok(fs.existsSync(workflowFile), `missing workflow file: ${workflowFile}`);
  return fs.readFileSync(workflowFile, 'utf8');
}

// Counts the leading spaces of a line.
function indentOf(line) {
  return line.match(/^ */)[0].length;
}

// Returns the indented body under each line that matches headerRe, without a YAML parser.
function blocksUnder(text, headerRe) {
  const lines = text.split('\n');
  const blocks = [];
  lines.forEach((line, index) => {
    if (!headerRe.test(line)) return;
    const indent = indentOf(line);
    const body = [];
    for (let i = index + 1; i < lines.length; i += 1) {
      const next = lines[i];
      if (next.trim() !== '' && indentOf(next) <= indent) break;
      body.push(next);
    }
    blocks.push(body.join('\n'));
  });
  return blocks;
}

// Joins backslash-continued lines so that each shell command sits on one line.
function joinContinuations(text) {
  return text.replace(/\\\r?\n\s*/g, ' ');
}

// Returns the trigger body for an event under the on: key, or an empty string when absent.
function triggerBody(text, event) {
  const onBlock = blocksUnder(text, /^on:/)[0] ?? '';
  return blocksUnder(onBlock, new RegExp(`^\\s*${event}:`))[0] ?? '';
}

// Lists the branch names of a trigger body, in block or inline form.
function branchesOf(trigger) {
  const inline = trigger.match(/^\s*branches:(.*)$/m)?.[1] ?? '';
  const children = blocksUnder(trigger, /^\s*branches:/).join('\n');
  return `${inline}\n${children}`
    .split(/[\s,[\]-]+/)
    .map((name) => name.replace(/^['"]|['"]$/g, ''))
    .filter((name) => name !== '');
}

test('req-004 AC-1: the workflow triggers on pull_request and push with main as the only branch', () => {
  const text = readWorkflow();

  for (const event of ['pull_request', 'push']) {
    assert.ok(triggerBody(text, event) !== '', `missing ${event} trigger`);
    assert.deepEqual(branchesOf(triggerBody(text, event)), ['main'], `${event} branches are not main only`);
  }
});

test('req-003 AC-3: the pull_request and push triggers cover src/**, the document, and the workflow file', () => {
  const text = readWorkflow();
  const requiredPaths = [
    'src/**',
    'docs/version-separation-comparison.md',
    '.github/workflows/version-separation-metrics.yml',
  ];

  for (const event of ['pull_request', 'push']) {
    const trigger = triggerBody(text, event);
    for (const rel of requiredPaths) {
      assert.ok(trigger.includes(rel), `${event} paths do not include ${rel}`);
    }
  }
});

test('req-003 AC-3: permissions grant contents: read', () => {
  const text = readWorkflow();
  const permissionBlocks = blocksUnder(text, /^\s*permissions:/);

  assert.ok(permissionBlocks.length > 0, 'no permissions: block');
  assert.ok(
    permissionBlocks.some((block) => /^\s*contents:\s*read\s*$/m.test(block)),
    'no permissions: block sets contents: read',
  );
});

test('req-003 AC-3: the runner is ubuntu-26.04', () => {
  const text = readWorkflow();
  const runsOn = text.split('\n')
    .map((line) => line.match(/^\s*runs-on:\s*(.+?)\s*$/)?.[1])
    .filter((value) => value !== undefined);

  assert.ok(runsOn.length > 0, 'no runs-on: line');
  for (const value of runsOn) {
    assert.equal(value.replace(/^['"]|['"]$/g, ''), 'ubuntu-26.04', `runs-on is ${value}`);
  }
});

test('req-003 AC-3: every uses: line pins an action to a 40-hex commit sha', () => {
  const text = readWorkflow();
  const uses = text.split('\n')
    .map((line) => line.match(/^\s*(?:-\s*)?uses:\s*(\S+)/)?.[1])
    .filter((value) => value !== undefined)
    .map((value) => value.replace(/^['"]|['"]$/g, ''))
    .filter((value) => !value.startsWith('./'));

  assert.ok(uses.length > 0, 'no uses: lines to check');
  for (const value of uses) {
    assert.match(value, /@[0-9a-f]{40}$/, `uses is not pinned to a commit sha: ${value}`);
  }
});

test('req-003 AC-3: a step runs node --test with coverage flags over the metrics tests', () => {
  const commands = joinContinuations(readWorkflow()).split('\n');
  const testCommand = commands.find((line) => (
    /\bnode\b.*\s--test\b/.test(line)
    && line.includes('--experimental-test-coverage')
    && line.includes('--test-coverage-lines=90')
    && line.includes('src/version-separation-metrics/test/*.test.mjs')
  ));

  assert.ok(testCommand, 'no step runs node --test with --experimental-test-coverage, --test-coverage-lines=90, and src/version-separation-metrics/test/*.test.mjs');
});

test('req-003 AC-3: a step runs the CLI with --check', () => {
  const commands = joinContinuations(readWorkflow()).split('\n');

  assert.ok(
    commands.some((line) => /\bnode\s+src\/version-separation-metrics\/cli\.mjs\s+--check\b/.test(line)),
    'no step runs node src/version-separation-metrics/cli.mjs --check',
  );
});

test('req-004 AC-1: a step fails unless the Node major version is exactly 24', () => {
  const joined = joinContinuations(readWorkflow());
  const probes = /process\.versions\.node|process\.version\b|\bnode\s+(?:--version|-v|-p)\b/;

  assert.ok(probes.test(joined), 'no step probes the Node version');
  assert.match(joined, /(?:!==|-eq|-ne|==?)\s*['"]?24\b/, 'no step compares the Node major version with exactly 24');
  assert.doesNotMatch(joined, /(?:>=|-ge|>|-gt)\s*['"]?\d+\b/, 'a step accepts a Node major version range');
});
