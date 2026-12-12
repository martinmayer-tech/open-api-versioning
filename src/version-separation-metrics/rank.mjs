// Ranks the prototypes by rank sum over the six ADR-0037 criteria and renders the generated block.

/** The six ADR-0037 criteria, in column order. Lower is better on each. */
export const CRITERIA = [
  'centralRefs',
  'wiringLines',
  'versionModuleLines',
  'retirementOutside',
  'addVersionSteps',
  'missingGuards',
];

const HEADINGS = [
  'Place', 'Prototype', 'Central refs', 'Wiring lines', 'v2 module lines',
  'Retirement outside v1', 'Add-a-version steps', 'Missing guards', 'Rank sum',
];

/**
 * Gives each value its competition rank: 1 plus the count of strictly lower values, so ties share the lower rank.
 * @param {number[]} values one measure per prototype
 * @returns {number[]} ranks in the same order as values
 */
export function competitionRanks(values) {
  return values.map((value) => 1 + values.filter((other) => other < value).length);
}

/**
 * Ranks each prototype on every criterion, sums the ranks, and orders by rank sum.
 * A tie goes to fewer add-a-version steps, then fewer central references, then name order.
 * @param {object[]} rows measure rows from measurePrototype
 * @returns {object[]} new rows with `ranks` per criterion and `total` (the rank sum), best first
 */
export function rankPrototypes(rows) {
  const ranksByCriterion = Object.fromEntries(CRITERIA.map(
    (criterion) => [criterion, competitionRanks(rows.map((row) => row[criterion]))]));
  const ranked = rows.map((row, index) => {
    const ranks = Object.fromEntries(CRITERIA.map((criterion) => [criterion, ranksByCriterion[criterion][index]]));
    const total = CRITERIA.reduce((sum, criterion) => sum + ranks[criterion], 0);
    return { ...row, ranks, total };
  });
  return ranked.sort(compareRanked);
}

/**
 * Orders two ranked rows: lower rank sum first, then fewer add-a-version steps,
 * then fewer central references, then prototype id in code-unit order.
 * @param {object} a a ranked row
 * @param {object} b a ranked row
 * @returns {number} negative when a comes first, positive when b comes first
 */
function compareRanked(a, b) {
  return a.total - b.total
    || a.addVersionSteps - b.addVersionSteps
    || a.centralRefs - b.centralRefs
    || compareIds(a.id, b.id);
}

/**
 * Compares two prototype ids in code-unit order.
 * @param {string} a an id
 * @param {string} b an id
 * @returns {number} -1, 0, or 1
 */
function compareIds(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Renders the generated block: a Markdown table with one row per ranked prototype.
 * @param {object[]} ranked rows from rankPrototypes
 * @returns {string} the table, ending with a newline
 */
export function renderBlock(ranked) {
  const lines = [
    `| ${HEADINGS.join(' | ')} |`,
    `|${HEADINGS.map(() => '---').join('|')}|`,
    ...ranked.map((prototype, index) => {
      const cells = CRITERIA.map((criterion) => `${prototype[criterion]} (${prototype.ranks[criterion]})`);
      return `| ${index + 1} | \`${prototype.id}\` | ${cells.join(' | ')} | ${prototype.total} |`;
    }),
  ];
  return `${lines.join('\n')}\n`;
}
