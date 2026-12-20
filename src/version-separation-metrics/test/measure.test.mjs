// REGRESSION-CANDIDATE: covers the six ADR-0037 measures, the comment filter, and the cited-path check, tagged for human review
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isCommentLine,
  codeLines,
  versionRefs,
  sourceFiles,
  measurePrototype,
  loadEvidence,
} from '../measure.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const evidenceFile = path.join(repoRoot, 'src', 'version-separation-metrics', 'evidence.json');

const MEASURES = [
  'centralRefs',
  'wiringLines',
  'versionModuleLines',
  'retirementOutside',
  'addVersionSteps',
  'missingGuards',
];

function lines(...rows) {
  return rows.join('\n') + '\n';
}

// Writes a fixture tree into a new temp folder. The folder is removed after the test.
function makeTree(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'req-001-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
  }
  return dir;
}

// A prototype with hand-counted measures:
//   centralRefs 3 (main.ts 2, wiring.ts line 3 is 1)
//   wiringLines 4 (wiring.ts lines 2 and 4, config.ts 2)
//   versionModuleLines 5 (handler.ts 3, module.ts 2)
//   retirementOutside 0, addVersionSteps 2, missingGuards 1
const PROTO_FILES = {
  'proto/README.md': lines('# proto'),
  'proto/tests/guard.test.ts': lines('test("v1 guard", () => {});'),
  'proto/app/main.ts': lines(
    '// entry point, mentions v1 in a comment',
    'import { one } from "./versions/v1/handler";',
    'import { two } from "./versions/v2/handler";',
    '',
    'const app = start(one, two);',
  ),
  'proto/app/wiring.ts': lines(
    '/* routing wiring */',
    'import { legacy } from "./legacy";',
    'export const rev = "v3";',
    'export const pick = "/api/v{n}";',
  ),
  'proto/app/config.ts': lines('// config', 'export const port = 8080;', 'const debug = false;'),
  'proto/app/routes.spec.ts': lines('export const v9 = "v9";'),
  'proto/app/notes.md': lines('v1 v2 v3'),
  'proto/app/node_modules/pkg/index.ts': lines('export const v1 = "v1";'),
  'proto/app/versions/v1/handler.ts': lines('export const v1 = "v1";'),
  'proto/app/versions/v1/retire.ts': lines('export const retired = "v1";'),
  'proto/app/versions/v2/handler.ts': lines(
    '// v2 handler',
    'export function handle() {',
    '  return "v2";',
    '}',
    '',
    '/* done */',
  ),
  'proto/app/versions/v2/module.ts': lines('# module', 'const a = 1;', '', 'const b = 2;'),
};

const PROTO_ENTRY = {
  id: 'fixture-proto',
  root: 'proto',
  sourceRoots: ['proto/app'],
  versionFolders: { v1: 'proto/app/versions/v1', v2: 'proto/app/versions/v2' },
  wiringFiles: [
    { path: 'proto/app/wiring.ts', lines: [[2, 2], [4, 4]] },
    { path: 'proto/app/config.ts' },
  ],
  retirementFile: 'proto/app/versions/v1/retire.ts',
  addVersion: [
    { step: 'Add the registry entry', cite: 'proto/app/config.ts' },
    { step: 'Run the generator', cite: 'proto/README.md' },
  ],
  guards: {
    newVersion: 'proto/tests/guard.test.ts',
    isolation: null,
    badName: 'proto/tests/guard.test.ts',
  },
};

function protoFixture(t) {
  return { repo: makeTree(t, PROTO_FILES), entry: structuredClone(PROTO_ENTRY) };
}

test('req-001 AC-2: isCommentLine marks comment lines and leaves code and blank lines unmarked', () => {
  for (const line of ['// note', '   # note', '/* open', '  * star', '  */', '  *', '  """doc']) {
    assert.equal(isCommentLine(line), true, `expected comment: ${line}`);
  }
  for (const line of ['', '   ', 'const a = 1;', 'x = "# not a comment"']) {
    assert.equal(isCommentLine(line), false, `expected code or blank: ${line}`);
  }
});

test('req-001 AC-2: isCommentLine counts a #[ attribute line as code', () => {
  assert.equal(isCommentLine('#[derive(Clone)]'), false);
  assert.equal(isCommentLine('    #[test]'), false);
  assert.equal(isCommentLine('#[Override]'), false);
  assert.equal(isCommentLine('# note'), true);
  assert.equal(codeLines('#[test]\nfn a() {}\n# c'), 2);
});

test('req-004: isCommentLine counts an inner attribute, a leading dereference, and a pre-decrement as code', () => {
  for (const line of ['#![allow(dead_code)]', '    #![cfg(test)]', '    *ptr = 5;', '*p += 1;', '    --count;']) {
    assert.equal(isCommentLine(line), false, `expected code: ${line}`);
  }
  assert.equal(codeLines(lines('#![allow(dead_code)]', '*ptr = 5;', '--count;', ' * note')), 3);
});

test('req-001 AC-2: codeLines skips blank and comment lines', () => {
  const text = lines(
    '// header',
    '# hash',
    '',
    '   ',
    'const a = 1;',
    '  /* inline block */',
    '  let b = 2;',
    ' * block continuation',
    '"""doc"""',
    'x = 3',
  );
  assert.equal(codeLines(text), 3);
});

test('req-001 AC-2: codeLines counts a file of only comments and blanks as zero', () => {
  const text = lines('// a', '# b', '/* c */', ' * d', ' */', ' *', '"""f"""', '', '   ');
  assert.equal(codeLines(text), 0);
});

test('req-001 AC-2: versionRefs counts non-comment lines that name a version as a whole word or path segment', () => {
  const text = lines(
    'const path = "x/versions/v1";',
    'use V2;',
    '// see v1',
    'const ipv4 = 1;',
    'const base = "/api/v{n}";',
    'const re = "v[0-9]+";',
    'name = HTTP/1.1',
    'const x = my_v1;',
    'const y = v1x;',
    'const z = "v1_x";',
    'const w = "v1"; const q = "v2";',
  );
  assert.equal(versionRefs(text), 3);
});

test('req-001 AC-2: versionRefs counts zero for comment lines that name a version', () => {
  const text = lines('// v1', '# v2', '/* v3 */', ' * v4', ' */ v5', '"""v6"""');
  assert.equal(versionRefs(text), 0);
});

test('req-001 AC-2: sourceFiles returns code files in sorted order and drops test files and other extensions', (t) => {
  const dir = makeTree(t, {
    'app/main.py': lines('x = 1'),
    'app/util.ts': lines('export {};'),
    'app/handler.go': lines('package app'),
    'app/nested/deep.php': lines('<?php'),
    'app/nested/Thing.cs': lines('class Thing {}'),
    'app/nested/Core.java': lines('class Core {}'),
    'app/nested/lib.rs': lines('fn main() {}'),
    'app/nested/testing.py': lines('x = 2'),
    'app/readme.md': lines('# readme'),
    'app/legacy.js': lines('x'),
    'app/test_api.py': lines('x = 3'),
    'app/nested/test_ok.py': lines('x = 4'),
    'app/api.test.ts': lines('x'),
    'app/api.spec.ts': lines('x'),
    'app/store_test.go': lines('package app'),
  });
  const expected = [
    'app/handler.go',
    'app/main.py',
    'app/nested/Core.java',
    'app/nested/Thing.cs',
    'app/nested/deep.php',
    'app/nested/lib.rs',
    'app/nested/testing.py',
    'app/util.ts',
  ].map((rel) => path.join(dir, rel)).sort();
  assert.deepEqual(sourceFiles(path.join(dir, 'app')), expected);
});

test('req-001 AC-2: sourceFiles skips build and dependency folders at any depth', (t) => {
  const dir = makeTree(t, {
    'app/keep.ts': lines('x'),
    'app/node_modules/x.ts': lines('x'),
    'app/vendor/y.go': lines('package y'),
    'app/target/z.rs': lines('fn z() {}'),
    'app/bin/a.cs': lines('class A {}'),
    'app/obj/b.cs': lines('class B {}'),
    'app/.venv/c.py': lines('x = 1'),
    'app/__pycache__/d.py': lines('x = 1'),
    'app/cache/e.ts': lines('x'),
    'app/dist/f.ts': lines('x'),
    'app/coverage/g.ts': lines('x'),
    'app/.git/h.ts': lines('x'),
    'app/nested/vendor/i.go': lines('package i'),
  });
  assert.deepEqual(sourceFiles(path.join(dir, 'app')), [path.join(dir, 'app', 'keep.ts')]);
});

test('req-001 AC-2: sourceFiles returns a file path as the only entry', (t) => {
  const dir = makeTree(t, { 'app/main.ts': lines('x') });
  const file = path.join(dir, 'app', 'main.ts');
  assert.deepEqual(sourceFiles(file), [file]);
});

test('req-001 AC-2: measurePrototype counts central version references outside the version folders', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).centralRefs, 3);
});

test('req-001 AC-2: measurePrototype excludes a version folder given as a single file', (t) => {
  const { repo, entry } = protoFixture(t);
  entry.versionFolders.v1 = 'proto/app/versions/v1/handler.ts';
  // retire.ts now sits outside the v1 path and names v1 on one line.
  assert.equal(measurePrototype(entry, repo).centralRefs, 4);
});

test('req-001 AC-2: measurePrototype counts wiring code lines within the cited ranges', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).wiringLines, 4);
});

test('req-001 AC-2: measurePrototype counts version module code lines in the v2 folder', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).versionModuleLines, 5);
});

test('req-001 AC-2: measurePrototype scores retirement locality 0 when the declaration sits in v1', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).retirementOutside, 0);
});

test('req-001 AC-2: measurePrototype scores retirement locality 1 when the declaration sits outside v1', (t) => {
  const { repo, entry } = protoFixture(t);
  entry.retirementFile = 'proto/app/config.ts';
  assert.equal(measurePrototype(entry, repo).retirementOutside, 1);
});

test('req-001 AC-2: measurePrototype counts the add-a-version steps from the manifest', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).addVersionSteps, 2);
});

test('req-001 AC-2: measurePrototype counts the guard kinds that are missing', (t) => {
  const { repo, entry } = protoFixture(t);
  assert.equal(measurePrototype(entry, repo).missingGuards, 1);

  entry.guards = { newVersion: null, isolation: null, badName: null };
  assert.equal(measurePrototype(entry, repo).missingGuards, 3);

  entry.guards = {
    newVersion: 'proto/tests/guard.test.ts',
    isolation: 'proto/tests/guard.test.ts',
    badName: 'proto/tests/guard.test.ts',
  };
  assert.equal(measurePrototype(entry, repo).missingGuards, 0);
});

const MISSING_CASES = [
  ['root', (e) => { e.root = 'proto-gone'; }, 'proto-gone'],
  ['a sourceRoots item', (e) => { e.sourceRoots.push('proto/gone-src'); }, 'proto/gone-src'],
  ['the v1 versionFolders value', (e) => { e.versionFolders.v1 = 'proto/app/versions/v1-gone'; }, 'proto/app/versions/v1-gone'],
  ['the v2 versionFolders value', (e) => { e.versionFolders.v2 = 'proto/app/versions/v2-gone'; }, 'proto/app/versions/v2-gone'],
  ['a wiringFiles path', (e) => { e.wiringFiles[1].path = 'proto/app/config-gone.ts'; }, 'proto/app/config-gone.ts'],
  ['retirementFile', (e) => { e.retirementFile = 'proto/app/retire-gone.ts'; }, 'proto/app/retire-gone.ts'],
  ['an addVersion cite', (e) => { e.addVersion[1].cite = 'proto/gone-cite.md'; }, 'proto/gone-cite.md'],
  ['a guard cite', (e) => { e.guards.newVersion = 'proto/tests/gone.test.ts'; }, 'proto/tests/gone.test.ts'],
];

for (const [label, mutate, missing] of MISSING_CASES) {
  test(`req-001 AC-3: measurePrototype throws naming the path when ${label} does not exist`, (t) => {
    const { repo, entry } = protoFixture(t);
    mutate(entry);
    assert.throws(
      () => measurePrototype(entry, repo),
      (err) => err instanceof Error && err.message.includes(missing),
    );
  });
}

test('req-001 AC-1: loadEvidence returns the seven prototypes from the manifest', () => {
  const prototypes = loadEvidence(evidenceFile);
  assert.ok(Array.isArray(prototypes));
  assert.equal(prototypes.length, 7);
});

test('req-001 AC-1: measurePrototype returns the matching id and six non-negative integers for each repo prototype', async (t) => {
  const prototypes = loadEvidence(evidenceFile);
  for (const entry of prototypes) {
    await t.test(entry.id, () => {
      const got = measurePrototype(entry, repoRoot);
      assert.equal(got.id, entry.id);
      for (const key of MEASURES) {
        assert.ok(
          Number.isInteger(got[key]) && got[key] >= 0,
          `${key} is ${got[key]} for ${entry.id}`,
        );
      }
    });
  }
});
