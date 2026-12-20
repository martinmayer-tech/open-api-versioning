// req-001: path normalisation, symlink skipping, root containment, and the evidence validator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEvidence, measurePrototype, sourceFiles, validateEntry } from '../measure.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..', '..', '..');
const evidenceFile = path.join(repoRoot, 'src', 'version-separation-metrics', 'evidence.json');

// Makes a temp folder that the test removes afterwards.
function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'req-001-safe-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function writeFiles(dir, files) {
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
  }
}

// A repo folder inside a temp folder, with a sibling folder outside the repo.
function fixture(t) {
  const base = tempDir(t);
  const repo = path.join(base, 'repo');
  writeFiles(base, {
    'outside/secret.ts': 'export const a = "v1";\nexport const b = "v2";\n',
    'repo/p/lib/main.ts': 'export const one = "v1";\n',
    'repo/p/v1/old.ts': 'export const old = "v1";\n',
    'repo/p/v1/retire.ts': 'export const retired = "v1";\n',
    'repo/p/v2/new.ts': 'export const fresh = "v2";\nconst x = 1;\n',
    'repo/p/wire.ts': 'const a = 1;\nconst b = 2;\nconst c = 3;\n',
    'repo/p/test.md': '# guard\n',
  });
  const entry = {
    id: 'fixture-safe',
    root: 'p',
    sourceRoots: ['p'],
    versionFolders: { v1: 'p/v1', v2: 'p/v2' },
    wiringFiles: [{ path: 'p/wire.ts', lines: [[1, 2]] }, { path: 'p/wire.ts' }],
    retirementFile: 'p/v1/retire.ts',
    addVersion: [{ step: 'Add a folder', cite: 'p/test.md' }],
    guards: { newVersion: 'p/test.md', isolation: null, badName: null },
  };
  return { base, repo, entry };
}

test('req-001 AC-1: a version folder cited with a trailing slash measures the same as without it', (t) => {
  const { repo, entry } = fixture(t);
  const plain = measurePrototype(entry, repo);
  const slashed = structuredClone(entry);
  slashed.versionFolders = { v1: 'p/v1/', v2: 'p/v2/' };
  slashed.sourceRoots = ['p/'];
  assert.deepEqual(measurePrototype(slashed, repo), plain);
  assert.equal(plain.centralRefs, 1);
  assert.equal(plain.retirementOutside, 0);
});

test('req-001 AC-2: the walk skips a symlinked file and a symlinked folder', (t) => {
  const { base, repo, entry } = fixture(t);
  const before = measurePrototype(entry, repo);
  fs.symlinkSync(path.join(base, 'outside', 'secret.ts'), path.join(repo, 'p', 'lib', 'link.ts'));
  fs.symlinkSync(path.join(base, 'outside'), path.join(repo, 'p', 'linkdir'));
  fs.symlinkSync(path.join(base, 'gone.ts'), path.join(repo, 'p', 'lib', 'dangling.ts'));
  assert.deepEqual(measurePrototype(entry, repo), before);
  assert.deepEqual(sourceFiles(path.join(repo, 'p', 'linkdir')), []);
});

const OUTSIDE_CASES = [
  ['root', (e) => { e.root = '../outside'; }],
  ['sourceRoots', (e) => { e.sourceRoots = ['../outside']; }],
  ['versionFolders.v1', (e) => { e.versionFolders.v1 = '../outside'; }],
  ['versionFolders.v2', (e) => { e.versionFolders.v2 = 'p/../../outside'; }],
  ['wiringFiles', (e) => { e.wiringFiles[1].path = '../outside/secret.ts'; }],
  ['retirementFile', (e) => { e.retirementFile = '../outside/secret.ts'; }],
  ['addVersion', (e) => { e.addVersion[0].cite = '../outside/secret.ts'; }],
  ['guards.isolation', (e) => { e.guards.isolation = '../outside/secret.ts'; }],
];

for (const [field, mutate] of OUTSIDE_CASES) {
  test(`req-001 AC-2: a ${field} path outside the repo root fails and names the entry`, (t) => {
    const { repo, entry } = fixture(t);
    mutate(entry);
    assert.throws(() => measurePrototype(entry, repo), (err) => {
      assert.match(err.message, /fixture-safe/);
      assert.match(err.message, /outside the repo root/);
      assert.ok(err.message.includes(field.split('.')[0]), err.message);
      return true;
    });
  });
}

test('req-001 AC-2: an absolute cited path outside the repo root fails', (t) => {
  const { base, repo, entry } = fixture(t);
  entry.retirementFile = path.join(base, 'outside', 'secret.ts');
  assert.throws(() => measurePrototype(entry, repo), /fixture-safe.*outside the repo root/);
});

test('req-001 AC-2: a read error names the entry id', (t) => {
  const { repo, entry } = fixture(t);
  // A folder cited as a wiring file cannot be read as text.
  entry.wiringFiles[1].path = 'p/lib';
  assert.throws(() => measurePrototype(entry, repo), /^Error: fixture-safe: .*EISDIR/s);
});

test('req-001 AC-3: an entry with no sourceRoots fails and names the entry and the field', () => {
  const entry = { id: 'no-roots', root: 'p', versionFolders: { v1: 'a', v2: 'b' }, wiringFiles: [],
    retirementFile: 'a', addVersion: [], guards: { newVersion: null, isolation: null, badName: null } };
  assert.throws(() => validateEntry(entry), /no-roots: sourceRoots/);
});

test('req-001 AC-3: loadEvidence fails on a malformed entry and names the entry and the field', (t) => {
  const dir = tempDir(t);
  const file = path.join(dir, 'evidence.json');
  const good = loadEvidence(evidenceFile)[0];
  const bad = structuredClone(good);
  delete bad.sourceRoots;
  fs.writeFileSync(file, JSON.stringify({ prototypes: [good, bad] }));
  assert.throws(() => loadEvidence(file), new RegExp(`${good.id}: sourceRoots`));
});

test('req-001 AC-3: loadEvidence fails when prototypes is not an array', (t) => {
  const dir = tempDir(t);
  const file = path.join(dir, 'evidence.json');
  fs.writeFileSync(file, JSON.stringify({}));
  assert.throws(() => loadEvidence(file), /prototypes/);
});

test('req-001 AC-3: the current evidence manifest passes the validator', () => {
  for (const entry of loadEvidence(evidenceFile)) validateEntry(entry);
});

const SHAPE_CASES = [
  ['an entry that is not an object', () => null, 'prototypes[0]', 'entry'],
  ['a missing id', (e) => { delete e.id; }, 'prototypes[0]', 'id'],
  ['an empty id', (e) => { e.id = ''; }, 'prototypes[0]', 'id'],
  ['a numeric root', (e) => { e.root = 5; }, 'fixture-safe', 'root'],
  ['empty sourceRoots', (e) => { e.sourceRoots = []; }, 'fixture-safe', 'sourceRoots'],
  ['a non-string sourceRoots item', (e) => { e.sourceRoots = [3]; }, 'fixture-safe', 'sourceRoots'],
  ['a missing versionFolders', (e) => { delete e.versionFolders; }, 'fixture-safe', 'versionFolders'],
  ['a missing v2 folder', (e) => { delete e.versionFolders.v2; }, 'fixture-safe', 'versionFolders.v2'],
  ['wiringFiles that is not an array', (e) => { e.wiringFiles = {}; }, 'fixture-safe', 'wiringFiles'],
  ['a wiring file with no path', (e) => { e.wiringFiles[0] = {}; }, 'fixture-safe', 'wiringFiles[0].path'],
  ['a wiring file that is null', (e) => { e.wiringFiles[1] = null; }, 'fixture-safe', 'wiringFiles[1]'],
  ['lines that is not an array', (e) => { e.wiringFiles[0].lines = 'x'; }, 'fixture-safe', 'wiringFiles[0].lines'],
  ['a range that is not a pair', (e) => { e.wiringFiles[0].lines = [[1]]; }, 'fixture-safe', 'wiringFiles[0].lines'],
  ['a range of non-integers', (e) => { e.wiringFiles[0].lines = [[1.5, 2]]; }, 'fixture-safe', 'wiringFiles[0].lines'],
  ['a range from zero', (e) => { e.wiringFiles[0].lines = [[0, 2]]; }, 'fixture-safe', 'wiringFiles[0].lines'],
  ['an inverted range', (e) => { e.wiringFiles[0].lines = [[5, 2]]; }, 'fixture-safe', 'wiringFiles[0].lines'],
  ['a missing retirementFile', (e) => { delete e.retirementFile; }, 'fixture-safe', 'retirementFile'],
  ['addVersion that is not an array', (e) => { e.addVersion = null; }, 'fixture-safe', 'addVersion'],
  ['a step with no text', (e) => { e.addVersion[0].step = 1; }, 'fixture-safe', 'addVersion[0].step'],
  ['a step with no cite', (e) => { delete e.addVersion[0].cite; }, 'fixture-safe', 'addVersion[0].cite'],
  ['a step that is a string', (e) => { e.addVersion[0] = 'x'; }, 'fixture-safe', 'addVersion[0]'],
  ['a missing guards object', (e) => { delete e.guards; }, 'fixture-safe', 'guards'],
  ['a missing guard kind', (e) => { delete e.guards.badName; }, 'fixture-safe', 'guards.badName'],
  ['a guard that is a number', (e) => { e.guards.isolation = 1; }, 'fixture-safe', 'guards.isolation'],
  ['equal sourceRoots', (e) => { e.sourceRoots = ['p', 'p/']; }, 'fixture-safe', 'sourceRoots'],
  ['a sourceRoot inside another', (e) => { e.sourceRoots = ['p/lib', 'p']; }, 'fixture-safe', 'sourceRoots'],
];

for (const [label, mutate, who, field] of SHAPE_CASES) {
  test(`req-001 AC-3: the validator rejects ${label} and names ${who} and ${field}`, (t) => {
    const { entry } = fixture(t);
    const changed = mutate(entry) === null ? null : entry;
    assert.throws(() => validateEntry(changed, 0), (err) => {
      assert.ok(err.message.startsWith(`${who}: ${field}`), err.message);
      return true;
    });
  });
}

test('req-001 AC-3: sibling sourceRoots with a shared name prefix do not overlap', (t) => {
  const { entry } = fixture(t);
  entry.sourceRoots = ['p/lib', 'p/lib2'];
  validateEntry(entry);
});

test('req-001 AC-3: a range past the end of its file fails and names the entry and the field', (t) => {
  const { repo, entry } = fixture(t);
  entry.wiringFiles[0].lines = [[1, 3], [3, 4]];
  assert.throws(() => measurePrototype(entry, repo), /^Error: fixture-safe: wiringFiles\[0\]\.lines .*3 lines/s);
  entry.wiringFiles[0].lines = [[1, 3]];
  assert.equal(measurePrototype(entry, repo).wiringLines, 6);
});

test('req-001 AC-3: a file with no final newline has as many lines as rows', (t) => {
  const { repo, entry } = fixture(t);
  fs.writeFileSync(path.join(repo, 'p', 'wire.ts'), 'const a = 1;\nconst b = 2;');
  entry.wiringFiles[0].lines = [[2, 2]];
  assert.equal(measurePrototype(entry, repo).wiringLines, 3);
  entry.wiringFiles[0].lines = [[3, 3]];
  assert.throws(() => measurePrototype(entry, repo), /2 lines/);
});

test('req-001 AC-2: a cited wiring file that links outside the repo fails', (t) => {
  const { base, repo, entry } = fixture(t);
  fs.symlinkSync(path.join(base, 'outside', 'secret.ts'), path.join(repo, 'p', 'link.ts'));
  const linked = structuredClone(entry);
  linked.wiringFiles = [{ path: 'p/link.ts', lines: [[1, 99]] }];
  assert.throws(() => measurePrototype(linked, repo), /wiringFiles\[0\]\.path: p\/link\.ts is outside the repo root/);
});

test('req-001 AC-2: a cited path under a folder that links outside the repo fails', (t) => {
  const { base, repo, entry } = fixture(t);
  writeFiles(base, { 'outside/api/v2/a.ts': 'export const a = 1;\n' });
  fs.symlinkSync(path.join(base, 'outside', 'api'), path.join(repo, 'p', 'linkdir'));
  const linked = structuredClone(entry);
  linked.versionFolders = { v1: 'p/v1', v2: 'p/linkdir/v2' };
  assert.throws(() => measurePrototype(linked, repo), /versionFolders\.v2: p\/linkdir\/v2 is outside the repo root/);
});

test('req-001 AC-2: a cited path that links inside the repo still measures', (t) => {
  const { repo, entry } = fixture(t);
  fs.symlinkSync(path.join(repo, 'p', 'wire.ts'), path.join(repo, 'p', 'alias.ts'));
  const linked = structuredClone(entry);
  linked.wiringFiles = [{ path: 'p/alias.ts', lines: [[1, 2]] }];
  assert.equal(measurePrototype(linked, repo).wiringLines, 2);
});

test('req-001 AC-3: an id with Markdown or table characters fails validation', () => {
  for (const id of ['a|b', 'a`b', 'a\nb', '<b>']) {
    const entry = { ...loadEvidence(evidenceFile)[0], id };
    assert.throws(() => validateEntry(entry), /id must hold only letters, digits, dots, hyphens, or underscores/);
  }
});
