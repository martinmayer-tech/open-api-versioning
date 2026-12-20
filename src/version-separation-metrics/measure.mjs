// Measures how one prototype separates versions, per the six ADR-0037 criteria.
// The tool only reads the evidence manifest and the cited files. It never writes.
import fs from 'node:fs';
import path from 'node:path';

// A `*` marks a comment only as a block-comment continuation: `* text`, `*/`, or a bare `*`.
const COMMENT_START = /^\s*(\/\/|#(?!!?\[)|\/\*|\*(\s|\/|$)|""")/;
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
 * or build and dependency folders. A file path returns itself. Symlinks are skipped.
 * @param {string} root folder or file path
 * @returns {string[]} file paths
 */
export function sourceFiles(root) {
  const stats = fs.lstatSync(root);
  if (stats.isSymbolicLink()) return [];
  if (stats.isFile()) return [root];
  const found = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (!SKIPPED_FOLDERS.has(entry.name)) found.push(...sourceFiles(full));
    } else if (CODE_EXTENSIONS.has(path.extname(entry.name)) && !TEST_FILE.test(entry.name)) {
      found.push(full);
    }
  }
  return found.sort();
}

const SAFE_ID = /^[A-Za-z0-9._-]+$/;

function isInside(file, folder) {
  return file === folder || file.startsWith(folder + path.sep);
}

/** Every repo path that the evidence manifest entry cites, keyed by its field. */
function citedPaths(entry) {
  return [
    ['root', entry.root],
    ...entry.sourceRoots.map((root, i) => [`sourceRoots[${i}]`, root]),
    ['versionFolders.v1', entry.versionFolders.v1],
    ['versionFolders.v2', entry.versionFolders.v2],
    ...entry.wiringFiles.map((wiring, i) => [`wiringFiles[${i}].path`, wiring.path]),
    ['retirementFile', entry.retirementFile],
    ...entry.addVersion.map((step, i) => [`addVersion[${i}].cite`, step.cite]),
    ...GUARD_KINDS.map((kind) => [`guards.${kind}`, entry.guards[kind]]).filter(([, cite]) => cite !== null),
  ];
}

/**
 * Fails unless each cited path exists and stays inside the repo root, both as written and once
 * every symlink on the path resolves, so a link can't pull an outside file into a count.
 */
function validateCitedPaths(entry, repoRoot, repoPath) {
  const realRoot = fs.realpathSync(repoRoot);
  for (const [field, cited] of citedPaths(entry)) {
    const full = repoPath(cited);
    const outside = new Error(`${field}: ${cited} is outside the repo root`);
    if (!isInside(full, repoRoot)) throw outside;
    if (!fs.existsSync(full)) throw new Error(`${field}: cited path does not exist: ${cited}`);
    if (!isInside(fs.realpathSync(full), realRoot)) throw outside;
  }
}

/** The number of lines in a text, not counting an empty row after a final newline. */
function lineCount(text) {
  const rows = text.split('\n');
  return text.endsWith('\n') ? rows.length - 1 : rows.length;
}

/** Fails unless every cited range ends within its wiring file. */
function validateRangesFit(entry, repoPath) {
  entry.wiringFiles.forEach((wiring, i) => {
    if (!wiring.lines) return;
    const count = lineCount(readText(repoPath(wiring.path)));
    const past = wiring.lines.find(([, to]) => to > count);
    if (past) throw new Error(`wiringFiles[${i}].lines range [${past}] ends past the file's ${count} lines`);
  });
}

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value !== '';
const isRange = (range) => Array.isArray(range) && range.length === 2
  && range.every(Number.isInteger) && range[0] >= 1 && range[0] <= range[1];

/** Lists the shape problems of one entry as [field, problem] pairs, first problem first. */
function shapeProblems(entry) {
  if (!isObject(entry)) return [['entry', 'must be an object']];
  const problems = [];
  const need = (ok, field, problem) => { if (!ok) problems.push([field, problem]); };
  need(isText(entry.id), 'id', 'must be a non-empty string');
  // The id goes into a Markdown table, so it may hold no pipe, backtick, angle bracket, or newline.
  need(!isText(entry.id) || SAFE_ID.test(entry.id), 'id', 'must hold only letters, digits, dots, hyphens, or underscores');
  need(isText(entry.root), 'root', 'must be a non-empty string');
  const roots = entry.sourceRoots;
  need(Array.isArray(roots) && roots.length > 0 && roots.every(isText),
    'sourceRoots', 'must be a non-empty array of non-empty strings');
  if (!isObject(entry.versionFolders)) {
    need(false, 'versionFolders', 'must be an object');
  } else {
    for (const key of ['v1', 'v2']) need(isText(entry.versionFolders[key]), `versionFolders.${key}`, 'must be a non-empty string');
  }
  if (!Array.isArray(entry.wiringFiles)) {
    need(false, 'wiringFiles', 'must be an array');
  } else {
    for (const [i, wiring] of entry.wiringFiles.entries()) {
      if (!isObject(wiring)) {
        need(false, `wiringFiles[${i}]`, 'must be an object');
        continue;
      }
      need(isText(wiring.path), `wiringFiles[${i}].path`, 'must be a non-empty string');
      need(wiring.lines === undefined || (Array.isArray(wiring.lines) && wiring.lines.every(isRange)),
        `wiringFiles[${i}].lines`, 'must be an array of [from, to] integer pairs with 1 <= from <= to');
    }
  }
  need(isText(entry.retirementFile), 'retirementFile', 'must be a non-empty string');
  if (!Array.isArray(entry.addVersion)) {
    need(false, 'addVersion', 'must be an array');
  } else {
    for (const [i, step] of entry.addVersion.entries()) {
      if (!isObject(step)) {
        need(false, `addVersion[${i}]`, 'must be an object');
        continue;
      }
      need(isText(step.step), `addVersion[${i}].step`, 'must be a non-empty string');
      need(isText(step.cite), `addVersion[${i}].cite`, 'must be a non-empty string');
    }
  }
  if (!isObject(entry.guards)) {
    need(false, 'guards', 'must be an object');
  } else {
    for (const kind of GUARD_KINDS) {
      need(entry.guards[kind] === null || isText(entry.guards[kind]), `guards.${kind}`, 'must be a path or null');
    }
  }
  return problems;
}

/** Names the first pair of source roots where one equals or sits inside the other, or null. */
function overlappingRoots(roots) {
  const resolved = roots.map((root) => path.resolve('/', root));
  for (let i = 0; i < roots.length; i += 1) {
    for (let j = 0; j < roots.length; j += 1) {
      if (i !== j && isInside(resolved[i], resolved[j])) return [roots[i], roots[j]];
    }
  }
  return null;
}

/**
 * Checks the shape of one evidence manifest entry.
 * @param {object} entry one prototype entry of the evidence manifest
 * @param {number} [index] position in the manifest, named when the entry has no id
 * @throws {Error} naming the entry id and the field of the first problem
 */
export function validateEntry(entry, index = 0) {
  const label = isObject(entry) && isText(entry.id) ? entry.id : `prototypes[${index}]`;
  const [problem] = shapeProblems(entry);
  if (problem) throw new Error(`${label}: ${problem[0]} ${problem[1]}`);
  const overlap = overlappingRoots(entry.sourceRoots);
  if (overlap) throw new Error(`${label}: sourceRoots ${overlap[0]} equals or sits inside ${overlap[1]}`);
}

/** Code lines in one wiring file, limited to its cited 1-based inclusive ranges when given. */
function wiringCodeLines(file, ranges) {
  const isCited = (lineNumber) =>
    !ranges || ranges.some(([from, to]) => lineNumber >= from && lineNumber <= to);
  return readText(file).split('\n').filter((row, index) => isCited(index + 1) && isCodeLine(row)).length;
}

/**
 * Measures one prototype from its evidence manifest entry.
 * @param {object} entry one prototype entry of the evidence manifest
 * @param {string} repoRoot folder that the entry's repo paths resolve against
 * @returns {{id: string, centralRefs: number, wiringLines: number, versionModuleLines: number,
 *   retirementOutside: number, addVersionSteps: number, missingGuards: number}}
 * @throws {Error} naming the entry id, and the field and path when a cited path is outside
 *   the repo root, does not exist, or cannot be read
 */
export function measurePrototype(entry, repoRoot) {
  validateEntry(entry);
  try {
    return measureValidEntry(entry, path.resolve(repoRoot));
  } catch (error) {
    throw new Error(`${entry.id}: ${error.message}`, { cause: error });
  }
}

function measureValidEntry(entry, repoRoot) {
  // path.resolve drops a trailing separator, so `v1/` and `v1` compare the same.
  const repoPath = (rel) => path.resolve(repoRoot, rel);
  validateCitedPaths(entry, repoRoot, repoPath);
  validateRangesFit(entry, repoPath);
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
 * @throws {Error} naming the entry and the field when an entry has the wrong shape
 */
export function loadEvidence(file) {
  const { prototypes } = JSON.parse(readText(file));
  if (!Array.isArray(prototypes)) throw new Error(`${file}: prototypes must be an array`);
  prototypes.forEach(validateEntry);
  return prototypes;
}
