import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..');
const evidenceFile = path.join(here, '..', 'evidence.json');
const prototypes = JSON.parse(fs.readFileSync(evidenceFile, 'utf8')).prototypes;
const GUARD_KINDS = ['newVersion', 'isolation', 'badName'];

/** Every repo path one entry cites, each with the field that names it. */
function citedPaths(entry) {
  return [
    { field: 'root', value: entry.root },
    ...entry.sourceRoots.map((value) => ({ field: 'sourceRoots', value })),
    ...Object.entries(entry.versionFolders).map(([key, value]) => ({ field: `versionFolders.${key}`, value })),
    ...entry.wiringFiles.map((wiring) => ({ field: 'wiringFiles', value: wiring.path })),
    { field: 'retirementFile', value: entry.retirementFile },
    ...entry.addVersion.map((step) => ({ field: 'addVersion', value: step.cite })),
    ...GUARD_KINDS.filter((kind) => entry.guards[kind] !== null)
      .map((kind) => ({ field: `guards.${kind}`, value: entry.guards[kind] })),
  ];
}

function isInsideOrEqual(child, parent) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function lineCount(file) {
  const text = fs.readFileSync(path.join(repoRoot, file), 'utf8');
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

test('REQ-003 the evidence lists all seven prototypes', () => {
  assert.equal(prototypes.length, 7);
});

for (const entry of prototypes) {
  test(`REQ-003 ${entry.id} cites only repo-relative paths that exist`, () => {
    for (const { field, value } of citedPaths(entry)) {
      const where = `${entry.id} ${field} ${value}`;
      assert.equal(typeof value, 'string', where);
      assert.ok(!value.endsWith('/'), `${where} has a trailing slash`);
      assert.ok(!path.isAbsolute(value), `${where} is absolute`);
      assert.ok(isInsideOrEqual(path.resolve(repoRoot, value), repoRoot), `${where} leaves the repo`);
      assert.ok(fs.existsSync(path.join(repoRoot, value)), `${where} does not exist`);
    }
  });

  test(`REQ-003 AC-1 ${entry.id} names an existing test file for each guard or null`, () => {
    for (const kind of GUARD_KINDS) {
      const guard = entry.guards[kind];
      assert.ok(kind in entry.guards, `${entry.id} guards.${kind} is missing`);
      if (guard === null) continue;
      assert.ok(fs.statSync(path.join(repoRoot, guard)).isFile(), `${entry.id} guards.${kind} ${guard} is not a file`);
    }
  });

  test(`REQ-003 AC-2 ${entry.id} keeps every wiring range inside its file`, () => {
    for (const wiring of entry.wiringFiles) {
      assert.ok(fs.statSync(path.join(repoRoot, wiring.path)).isFile(), `${wiring.path} is not a file`);
      if (wiring.lines === undefined) continue;
      const total = lineCount(wiring.path);
      assert.ok(Array.isArray(wiring.lines) && wiring.lines.length > 0, `${wiring.path} has no ranges`);
      let previousEnd = 0;
      for (const range of wiring.lines) {
        const where = `${entry.id} ${wiring.path} [${range}]`;
        assert.ok(Array.isArray(range) && range.length === 2, `${where} is not a pair`);
        const [from, to] = range;
        assert.ok(Number.isInteger(from) && Number.isInteger(to), `${where} holds a non-integer`);
        assert.ok(from >= 1 && from <= to && to <= total, `${where} falls outside 1 to ${total}`);
        assert.ok(from > previousEnd, `${where} overlaps or precedes the range before it`);
        previousEnd = to;
      }
    }
  });

  test(`REQ-003 AC-2 ${entry.id} starts and ends each wiring range on a code line`, () => {
    for (const wiring of entry.wiringFiles.filter((w) => w.lines !== undefined)) {
      const rows = fs.readFileSync(path.join(repoRoot, wiring.path), 'utf8').split('\n');
      for (const [from, to] of wiring.lines) {
        for (const lineNumber of [from, to]) {
          assert.notEqual(rows[lineNumber - 1].trim(), '', `${entry.id} ${wiring.path} line ${lineNumber} is blank`);
        }
      }
    }
  });

  test(`REQ-003 ${entry.id} has no overlapping source roots`, () => {
    const roots = entry.sourceRoots.map((root) => path.resolve(repoRoot, root));
    roots.forEach((root, i) => roots.forEach((other, j) => {
      if (i !== j) {
        assert.ok(!isInsideOrEqual(root, other), `${entry.id} source root ${entry.sourceRoots[i]} overlaps ${entry.sourceRoots[j]}`);
      }
    }));
  });
}
