// Command line entry: measures every prototype in the evidence manifest and prints the generated block.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadEvidence, measurePrototype } from './measure.mjs';
import { rankPrototypes, renderBlock } from './rank.mjs';

const componentDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(componentDir, '..', '..');

/**
 * Runs the CLI: reads the evidence manifest, measures and ranks each prototype, and prints the generated block.
 * @param {string[]} argv arguments after the script name
 * @param {{stdout: (text: string) => void, stderr: (text: string) => void}} io output streams
 * @returns {number} exit code: 0 on success, 1 when a cited path is missing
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
    io.stdout(renderBlock(rankPrototypes(rows)));
    return 0;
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
