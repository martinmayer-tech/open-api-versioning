// REGRESSION-CANDIDATE: covers the ADR-0037 rank sums, the tie-break order, and the ranked block layout, tagged for human review
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CRITERIA, competitionRanks, rankPrototypes, renderBlock } from '../rank.mjs';

const HEADER = '| Place | Prototype | Central refs | Wiring lines | v2 module lines | Retirement outside v1 | Add-a-version steps | Missing guards | Rank sum |';
const SEPARATOR = '|---|---|---|---|---|---|---|---|---|';

// A measure row with every criterion at zero unless overridden.
function row(id, measures = {}) {
  return {
    id,
    centralRefs: 0,
    wiringLines: 0,
    versionModuleLines: 0,
    retirementOutside: 0,
    addVersionSteps: 0,
    missingGuards: 0,
    ...measures,
  };
}

// Three prototypes whose measures are counted by hand:
// a: ranks 1,1,3,1,2,2 = 10; b: ranks 2,1,1,3,1,1 = 9; c: ranks 2,3,1,1,3,3 = 13.
function handCountedRows() {
  return [
    row('a', { centralRefs: 0, wiringLines: 10, versionModuleLines: 30, retirementOutside: 0, addVersionSteps: 2, missingGuards: 1 }),
    row('b', { centralRefs: 3, wiringLines: 10, versionModuleLines: 20, retirementOutside: 1, addVersionSteps: 1, missingGuards: 0 }),
    row('c', { centralRefs: 3, wiringLines: 25, versionModuleLines: 20, retirementOutside: 0, addVersionSteps: 3, missingGuards: 2 }),
  ];
}

test('req-002 AC-1: CRITERIA lists the six ADR-0037 criteria in order', () => {
  assert.deepEqual(CRITERIA, [
    'centralRefs',
    'wiringLines',
    'versionModuleLines',
    'retirementOutside',
    'addVersionSteps',
    'missingGuards',
  ]);
});

test('req-002 AC-1: competitionRanks gives 1 plus the count of strictly lower values', () => {
  assert.deepEqual(competitionRanks([5, 3, 3, 9]), [3, 1, 1, 4]);
});

test('req-002 AC-1: competitionRanks gives every value in a tie the shared lower rank', () => {
  assert.deepEqual(competitionRanks([2, 2, 2]), [1, 1, 1]);
});

test('req-002 AC-1: rankPrototypes gives each criterion rank and each total that match the hand count', () => {
  const ranked = rankPrototypes(handCountedRows());

  assert.deepEqual(ranked.map((item) => item.id), ['b', 'a', 'c']);
  assert.deepEqual(ranked.map((item) => item.total), [9, 10, 13]);
  assert.deepEqual(ranked.map((item) => item.ranks), [
    { centralRefs: 2, wiringLines: 1, versionModuleLines: 1, retirementOutside: 3, addVersionSteps: 1, missingGuards: 1 },
    { centralRefs: 1, wiringLines: 1, versionModuleLines: 3, retirementOutside: 1, addVersionSteps: 2, missingGuards: 2 },
    { centralRefs: 2, wiringLines: 3, versionModuleLines: 1, retirementOutside: 1, addVersionSteps: 3, missingGuards: 3 },
  ]);
});

test('req-002 AC-1: rankPrototypes gives tied measures the shared lower rank', () => {
  const ranked = rankPrototypes(handCountedRows());
  const byId = Object.fromEntries(ranked.map((item) => [item.id, item]));

  // b and c tie on central refs (3) and version module lines (20); a and b tie on wiring lines (10).
  assert.equal(byId.b.ranks.centralRefs, 2);
  assert.equal(byId.c.ranks.centralRefs, 2);
  assert.equal(byId.a.ranks.wiringLines, 1);
  assert.equal(byId.b.ranks.wiringLines, 1);
  assert.equal(byId.b.ranks.versionModuleLines, 1);
  assert.equal(byId.c.ranks.versionModuleLines, 1);
});

test('req-002 AC-2: equal totals put fewer add-a-version steps first, even with more central references', () => {
  const ranked = rankPrototypes([
    row('a', { addVersionSteps: 2, centralRefs: 0 }),
    row('b', { addVersionSteps: 1, centralRefs: 4 }),
  ]);

  assert.equal(ranked[0].total, ranked[1].total);
  assert.deepEqual(ranked.map((item) => item.id), ['b', 'a']);
});

test('req-002 AC-2: equal totals and equal add-a-version steps put fewer central references first', () => {
  const ranked = rankPrototypes([
    row('p', { centralRefs: 2, wiringLines: 10 }),
    row('q', { centralRefs: 0, wiringLines: 50 }),
  ]);

  assert.equal(ranked[0].total, ranked[1].total);
  assert.deepEqual(ranked.map((item) => item.id), ['q', 'p']);
});

test('req-002 AC-2: a further tie on every measure puts the prototype names in alphabetical order', () => {
  const ranked = rankPrototypes([row('zeta'), row('alpha')]);

  assert.equal(ranked[0].total, ranked[1].total);
  assert.deepEqual(ranked.map((item) => item.id), ['alpha', 'zeta']);
});

test('req-002 AC-3: renderBlock prints the exact table for two ranked prototypes', () => {
  const ranked = rankPrototypes([
    row('b', { centralRefs: 3, wiringLines: 60, versionModuleLines: 12, retirementOutside: 1, addVersionSteps: 2, missingGuards: 0 }),
    row('a', { centralRefs: 0, wiringLines: 47, versionModuleLines: 20, retirementOutside: 0, addVersionSteps: 0, missingGuards: 1 }),
  ]);

  assert.equal(renderBlock(ranked), [
    HEADER,
    SEPARATOR,
    '| 1 | `a` | 0 (1) | 47 (1) | 20 (2) | 0 (1) | 0 (1) | 1 (2) | 8 |',
    '| 2 | `b` | 3 (2) | 60 (2) | 12 (1) | 1 (2) | 2 (2) | 0 (1) | 10 |',
  ].join('\n') + '\n');
});

test('req-002 AC-1: rankPrototypes returns a new array and leaves the input rows unchanged', () => {
  const rows = [
    row('b', { centralRefs: 3, wiringLines: 60, versionModuleLines: 12, retirementOutside: 1, addVersionSteps: 2, missingGuards: 0 }),
    row('a', { centralRefs: 0, wiringLines: 47, versionModuleLines: 20, retirementOutside: 0, addVersionSteps: 0, missingGuards: 1 }),
  ];
  const before = structuredClone(rows);

  const ranked = rankPrototypes(rows);

  assert.notEqual(ranked, rows);
  assert.deepEqual(rows, before);
});
