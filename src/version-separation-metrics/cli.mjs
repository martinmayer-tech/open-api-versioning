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
const START = '<!-- metrics:start -->\n';
const END = '<!-- metrics:end -->';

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
    const rows = loadEvidence(evidenceFile).map((entry) => measurePrototype(entry, values.root));
    const fresh = renderBlock(rankPrototypes(rows));
    if (!values.check && !values.write) {
      io.stdout(fresh);
      return 0;
    }
    const shown = values.doc ?? defaultDoc;
    const docFile = values.doc ? path.resolve(values.doc) : path.join(values.root, defaultDoc);
    const text = fs.readFileSync(docFile, 'utf8');
    const startAt = text.indexOf(START);
    const endAt = text.indexOf(END, startAt);
    if (startAt < 0 || endAt < 0) {
      io.stderr(`${shown}: no ${START.trim()} ... ${END} block\n`);
      return 1;
    }
    const blockAt = startAt + START.length;
    if (values.write) {
      fs.writeFileSync(docFile, `${text.slice(0, blockAt)}${fresh}${text.slice(endAt)}`);
      return 0;
    }
    const current = text.slice(blockAt, endAt);
    if (current === fresh) return 0;
    const freshLines = fresh.split('\n');
    const currentLines = current.split('\n');
    const differs = freshLines.findIndex((row, i) => row !== currentLines[i]);
    const line = differs < 0 ? freshLines.length : differs;
    io.stderr(`${shown}: generated block is stale from block line ${line + 1}; `
      + 'run node src/version-separation-metrics/cli.mjs --write\n');
    return 1;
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
