import { readFileSync } from 'fs';
import { join } from 'path';

// 0000025 REQ-002: no install scripts, and a pinned, hardened workflow.
const componentDir = join(__dirname, '..', '..');
const workflow = readFileSync(
  join(componentDir, '..', '..', '.github', 'workflows', 'typescript-nestjs-versions.yml'),
  'utf8',
);

describe('scriptless, pinned build', () => {
  it('req-002 AC-1 .npmrc turns off install scripts', () => {
    const lines = readFileSync(join(componentDir, '.npmrc'), 'utf8').split('\n').map((l) => l.trim());
    expect(lines).toContain('ignore-scripts=true');
  });

  it('req-002 AC-2 the workflow pins the image, checks Node, audits, and spares main', () => {
    expect(workflow).not.toContain('ubuntu-latest');
    expect(workflow).toContain('runs-on: ubuntu-26.04');
    expect(workflow).toContain("process.versions.node.split('.')[0] !== '24'");
    expect(workflow).toContain('npm audit --omit=dev --audit-level=high');
    expect(workflow).toContain("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}");
  });

  it('req-002 AC-3 every action pins a full SHA with an exact release comment', () => {
    const uses = workflow.split('\n').filter((l) => l.includes('uses:'));
    expect(uses.length).toBeGreaterThan(0);
    for (const line of uses) expect(line).toMatch(/@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
  });
});
