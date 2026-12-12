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

function readText(file) {
  return fs.readFileSync(file, 'utf8');
}

function sumOver(items, count) {
  return items.reduce((sum, item) => sum + count(item), 0);
}

/**
 * True when the line starts with a comment marker after leading spaces.
 * @param {string} line
 * @returns {boolean}
 */
export function isCommentLine(line) {
  return COMMENT_START.test(line);
}

function isCodeLine(line) {
  return line.trim() !== '' && !isCommentLine(line);
}

/**
 * Counts the non-blank, non-comment lines in a text.
 * @param {string} text
 * @returns {number}
 */
export function codeLines(text) {
  return text.split('\n').filter(isCodeLine).length;
}

/**
 * Counts the code lines that name a version, such as `v1`, as a whole word or path segment.
 * @param {string} text
 * @returns {number}
 */
export function versionRefs(text) {
  return text.split('\n').filter((line) => isCodeLine(line) && VERSION_NAME.test(line)).length;
}

/**
 * Lists the app code files under a folder in sorted order, without test files
 * or build and dependency folders. A file path returns itself.
 * @param {string} root folder or file path
 * @returns {string[]} file paths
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

/** Every repo path that the evidence manifest entry cites. */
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

function validateCitedPathsExist(entry, repoPath) {
  for (const cited of citedPaths(entry)) {
    if (!fs.existsSync(repoPath(cited))) {
      throw new Error(`cited path does not exist: ${cited}`);
    }
  }
}

/** Code lines in one wiring file, limited to its cited 1-based inclusive ranges when given. */
function wiringCodeLines(file, ranges) {
  const rows = readText(file).split('\n');
  const isCited = (lineNumber) => ranges.some(([from, to]) => lineNumber >= from && lineNumber <= to);
  const cited = ranges ? rows.filter((_, index) => isCited(index + 1)) : rows;
  return codeLines(cited.join('\n'));
}

/**
 * Measures one prototype from its evidence manifest entry.
 * @param {object} entry one prototype entry of the evidence manifest
 * @param {string} repoRoot folder that the entry's repo paths resolve against
 * @returns {{id: string, centralRefs: number, wiringLines: number, versionModuleLines: number,
 *   retirementOutside: number, addVersionSteps: number, missingGuards: number}}
 * @throws {Error} naming the path when a cited path does not exist
 */
export function measurePrototype(entry, repoRoot) {
  const repoPath = (rel) => path.join(repoRoot, rel);
  validateCitedPathsExist(entry, repoPath);
  const v1Folder = repoPath(entry.versionFolders.v1);
  const v2Folder = repoPath(entry.versionFolders.v2);
  const isInVersionFolder = (file) => isInside(file, v1Folder) || isInside(file, v2Folder);

  const centralFiles = entry.sourceRoots
    .flatMap((root) => sourceFiles(repoPath(root)))
    .filter((file) => !isInVersionFolder(file));

  return {
    id: entry.id,
    centralRefs: sumOver(centralFiles, (file) => versionRefs(readText(file))),
    wiringLines: sumOver(entry.wiringFiles,
      (wiring) => wiringCodeLines(repoPath(wiring.path), wiring.lines)),
    versionModuleLines: sumOver(sourceFiles(v2Folder), (file) => codeLines(readText(file))),
    retirementOutside: isInside(repoPath(entry.retirementFile), v1Folder) ? 0 : 1,
    addVersionSteps: entry.addVersion.length,
    missingGuards: GUARD_KINDS.filter((kind) => entry.guards[kind] === null).length,
  };
}

/**
 * Reads the evidence manifest and returns its prototype entries.
 * @param {string} file path to the evidence manifest JSON
 * @returns {object[]} prototype entries
 */
export function loadEvidence(file) {
  return JSON.parse(readText(file)).prototypes;
}
