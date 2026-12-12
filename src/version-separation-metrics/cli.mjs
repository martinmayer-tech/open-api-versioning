// Command line entry: measures every prototype in the evidence manifest and prints, checks, or writes the generated block.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadEvidence, measurePrototype } from './measure.mjs';
import { rankPrototypes, renderBlock } from './rank.mjs';

const componentDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(componentDir, '..', '..');
const defaultDoc = path.join('docs', 'version-separation-comparison.md');
const MARKER_START = '<!-- metrics:start -->\n';
const MARKER_END = '<!-- metrics:end -->';

/**
 * Measures and ranks every prototype in the evidence manifest and renders the generated block.
 * @param {string} evidenceFile path to the evidence manifest
 * @param {string} root repo root that the manifest paths are relative to
 * @returns {string} the fresh generated block
 */
function generateBlock(evidenceFile, root) {
  const rows = loadEvidence(evidenceFile).map((entry) => measurePrototype(entry, root));
  return renderBlock(rankPrototypes(rows));
}

/**
 * Finds the generated block between the metrics markers.
 * @param {string} text the comparison document
 * @returns {{blockAt: number, endAt: number} | null} block start and end offsets, or null when a marker is absent
 */
function locateBlock(text) {
  const startAt = text.indexOf(MARKER_START);
  const endAt = text.indexOf(MARKER_END, startAt);
  if (startAt < 0 || endAt < 0) return null;
  return { blockAt: startAt + MARKER_START.length, endAt };
}

/**
 * Finds the first block line where the current block departs from the fresh block.
 * @param {string} fresh the fresh generated block
 * @param {string} current the block in the document, known to differ from fresh
 * @returns {number} the 1-based block line of the first difference
 */
function firstStaleLine(fresh, current) {
  const freshLines = fresh.split('\n');
  const currentLines = current.split('\n');
  const differs = freshLines.findIndex((row, i) => row !== currentLines[i]);
  return (differs < 0 ? freshLines.length : differs) + 1;
}

/**
 * Checks the document's generated block against fresh output, or writes fresh output into it.
 * @param {{doc?: string, root: string, write: boolean}} values parsed options
 * @param {string} fresh the fresh generated block
 * @param {(text: string) => void} stderr error stream
 * @returns {number} exit code: 0 when written or current, 1 when the markers are absent or the block is stale
 */
function syncDocument(values, fresh, stderr) {
  const shown = values.doc ?? defaultDoc;
  const docFile = values.doc ? path.resolve(values.doc) : path.join(values.root, defaultDoc);
  const text = fs.readFileSync(docFile, 'utf8');
  const block = locateBlock(text);
  if (!block) {
    stderr(`${shown}: no ${MARKER_START.trim()} ... ${MARKER_END} block\n`);
    return 1;
  }
  const { blockAt, endAt } = block;
  if (values.write) {
    fs.writeFileSync(docFile, `${text.slice(0, blockAt)}${fresh}${text.slice(endAt)}`);
    return 0;
  }
  const current = text.slice(blockAt, endAt);
  if (current === fresh) return 0;
  stderr(`${shown}: generated block is stale from block line ${firstStaleLine(fresh, current)}; `
    + 'run node src/version-separation-metrics/cli.mjs --write\n');
  return 1;
}

/**
 * Runs the CLI: reads the evidence manifest, measures and ranks each prototype, and prints the generated block.
 * With --check it compares the block between the metrics markers of --doc with fresh output;
 * with --write it replaces that block with fresh output.
 * @param {string[]} argv arguments after the script name
 * @param {{stdout: (text: string) => void, stderr: (text: string) => void}} io output streams
 * @returns {number} exit code: 0 on success, 1 when a cited path is missing, the markers are absent, or the block is stale
 */
export function main(argv, io) {
  const { values } = parseArgs({
    args: argv,
    options: {
      root: { type: 'string', default: defaultRoot },
      evidence: { type: 'string' },
      doc: { type: 'string' },
      check: { type: 'boolean', default: false },
      write: { type: 'boolean', default: false },
    },
  });
  const evidenceFile = values.evidence
    ?? path.join(values.root, 'src', 'version-separation-metrics', 'evidence.json');
  try {
    const fresh = generateBlock(evidenceFile, values.root);
    if (!values.check && !values.write) {
      io.stdout(fresh);
      return 0;
    }
    return syncDocument(values, fresh, io.stderr);
  } catch (error) {
    io.stderr(`${error.message}\n`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2), {
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  });
}
