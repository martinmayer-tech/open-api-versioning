// Measures how one prototype separates versions, per the six ADR-0037 criteria.
// The tool only reads the evidence manifest and the cited files. It never writes.
import fs from 'node:fs';
import path from 'node:path';

const COMMENT_START = /^\s*(\/\/|#|\/\*|\*|--|""")/;
const VERSION_NAME = /\b[vV]\d+\b/;
const CODE_EXTENSIONS = new Set(['.cs', '.go', '.java', '.php', '.py', '.rs', '.ts']);
const TEST_FILE = /(^test_|[._]test\.|\.spec\.)/;
const SKIPPED_FOLDERS = new Set([
  'node_modules', 'vendor', 'target', 'bin', 'obj', '.venv',
  '__pycache__', 'cache', 'dist', 'coverage', '.git',
]);
const GUARD_KINDS = ['newVersion', 'isolation', 'badName'];

/** True when the line starts with a comment marker after leading spaces. */
export function isCommentLine(line) {
  return COMMENT_START.test(line);
}

function isCodeLine(line) {
  return line.trim() !== '' && !isCommentLine(line);
}

/** Counts the non-blank, non-comment lines in a text. */
export function codeLines(text) {
  return text.split('\n').filter(isCodeLine).length;
}

/** Counts the code lines that name a version, such as `v1`, as a whole word or path segment. */
export function versionRefs(text) {
  return text.split('\n').filter((line) => isCodeLine(line) && VERSION_NAME.test(line)).length;
}

/**
 * Lists the app code files under a folder in sorted order, without test files
 * or build and dependency folders. A file path returns itself.
 */
export function sourceFiles(root) {
  if (fs.statSync(root).isFile()) return [root];
  const found = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_FOLDERS.has(entry.name)) found.push(...sourceFiles(full));
    } else if (CODE_EXTENSIONS.has(path.extname(entry.name)) && !TEST_FILE.test(entry.name)) {
      found.push(full);
    }
  }
  return found.sort();
}

function isInside(file, folder) {
  return file === folder || file.startsWith(folder + path.sep);
}

// Every repo path that the evidence manifest entry cites.
function citedPaths(entry) {
  return [
    entry.root,
    ...entry.sourceRoots,
    entry.versionFolders.v1,
    entry.versionFolders.v2,
    ...entry.wiringFiles.map((wiring) => wiring.path),
    entry.retirementFile,
    ...entry.addVersion.map((step) => step.cite),
    ...GUARD_KINDS.map((kind) => entry.guards[kind]).filter((cite) => cite !== null),
  ];
}

// Code lines in one wiring file, limited to its cited 1-based inclusive ranges when given.
function wiringCodeLines(file, ranges) {
  const rows = fs.readFileSync(file, 'utf8').split('\n');
  const cited = ranges
    ? rows.filter((_, i) => ranges.some(([from, to]) => i + 1 >= from && i + 1 <= to))
    : rows;
  return codeLines(cited.join('\n'));
}

/**
 * Measures one prototype from its evidence manifest entry. Repo paths resolve
 * against repoRoot. Throws naming the path when a cited path does not exist.
 */
export function measurePrototype(entry, repoRoot) {
  for (const cited of citedPaths(entry)) {
    if (!fs.existsSync(path.join(repoRoot, cited))) {
      throw new Error(`cited path does not exist: ${cited}`);
    }
  }
  const repoPath = (rel) => path.join(repoRoot, rel);
  const versionFolders = [entry.versionFolders.v1, entry.versionFolders.v2].map(repoPath);
  const read = (file) => fs.readFileSync(file, 'utf8');

  const centralRefs = entry.sourceRoots
    .flatMap((root) => sourceFiles(repoPath(root)))
    .filter((file) => !versionFolders.some((folder) => isInside(file, folder)))
    .reduce((sum, file) => sum + versionRefs(read(file)), 0);
  const wiringLines = entry.wiringFiles
    .reduce((sum, wiring) => sum + wiringCodeLines(repoPath(wiring.path), wiring.lines), 0);
  const versionModuleLines = sourceFiles(versionFolders[1])
    .reduce((sum, file) => sum + codeLines(read(file)), 0);
  const retirementOutside = isInside(repoPath(entry.retirementFile), versionFolders[0]) ? 0 : 1;
  const missingGuards = GUARD_KINDS.filter((kind) => entry.guards[kind] === null).length;

  return {
    id: entry.id,
    centralRefs,
    wiringLines,
    versionModuleLines,
    retirementOutside,
    addVersionSteps: entry.addVersion.length,
    missingGuards,
  };
}

/** Reads the evidence manifest and returns its prototype entries. */
export function loadEvidence(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8')).prototypes;
}
