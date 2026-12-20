// req-004: a timing check with headroom, kept apart from the unit tests so a slow runner fails only here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { main } from '../cli.mjs';

const LIMIT_MS = 10000;

test('req-004 timing: a full run over the repo finishes in under 10 seconds', () => {
  const started = performance.now();
  const code = main([], { stdout: () => {}, stderr: () => {} });
  const elapsed = performance.now() - started;

  assert.equal(code, 0);
  assert.ok(elapsed < LIMIT_MS, `main took ${elapsed} ms, limit ${LIMIT_MS} ms`);
});
