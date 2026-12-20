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

// 0000037 REQ-004: one Node major, main-only CI, strict flags, patched dev tools, named controllers.
const readJson = (file: string) => JSON.parse(readFileSync(join(componentDir, file), 'utf8'));

const triggerBranches = (event: string): string[] => {
  const block = workflow.split(/\n(?=\S)/).find((b) => b.startsWith('on:')) ?? '';
  const match = block.match(new RegExp(`\\n  ${event}:\\n(?:    .*\\n)*?    branches: \\[([^\\]]*)\\]`));
  return match ? match[1].split(',').map((b) => b.trim()) : [];
};

const versionParts = (version: string) => version.split('.').map(Number);
const atLeast = (version: string, floor: string) => {
  const [a, b] = [versionParts(version), versionParts(floor)];
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
};

describe('toolchain and hygiene', () => {
  it('req-004 AC-2 engines.node names one major, the one CI checks', () => {
    expect(readJson('package.json').engines.node).toBe('>=24 <25');
  });

  it('req-004 AC-3 the workflow triggers on main only', () => {
    expect(triggerBranches('pull_request')).toEqual(['main']);
    expect(triggerBranches('push')).toEqual(['main']);
    expect(workflow).not.toContain('master');
  });

  it('req-004 AC-1 tsconfig turns on the stricter flags', () => {
    const options = readJson('tsconfig.json').compilerOptions;
    expect(options).toMatchObject({ noUnusedLocals: true, noUnusedParameters: true, noImplicitReturns: true });
  });

  it('req-004 the lock holds no glob below 14.0.6 and no minimatch below 11.0.8', () => {
    const packages: Record<string, { version: string }> = readJson('package-lock.json').packages;
    const floors: Record<string, string> = { glob: '14.0.6', minimatch: '11.0.8' };
    const found = Object.entries(packages)
      .map(([path, entry]) => ({ name: path.split('node_modules/').pop() ?? '', version: entry.version }))
      .filter(({ name }) => name in floors);
    expect(found.length).toBeGreaterThan(0);
    for (const { name, version } of found) expect({ name, patched: atLeast(version, floors[name]) }).toEqual({ name, patched: true });
  });

  it('req-004 the controllers carry their version in the class name', () => {
    const { VersionModule: V1 } = require('../../src/versions/v1/version.module');
    const { VersionModule: V2 } = require('../../src/versions/v2/version.module');
    const names = (mod: object) => Reflect.getMetadata('controllers', mod).map((c: { name: string }) => c.name);
    expect(names(V1)).toEqual(['UsersV1Controller']);
    expect(names(V2)).toEqual(['UsersV2Controller']);
  });
});
