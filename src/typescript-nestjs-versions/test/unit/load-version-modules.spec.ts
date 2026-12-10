import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { loadVersionModules } from '../../src/versions/load-version-modules';

function makeVersion(root: string, name: string, body: string): void {
  fs.mkdirSync(path.join(root, name));
  fs.writeFileSync(path.join(root, name, 'version.module.js'), body);
}

describe('loadVersionModules', () => {
  let tmp: string;
  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'versions-'));
  });
  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('req-003 loads v[0-9]+ folders in numeric order and skips the rest', () => {
    const body = 'exports.VersionModule = class VersionModule {};';
    for (const n of ['v2', 'v10', 'beta', 'v1x']) makeVersion(tmp, n, body);
    makeVersion(tmp, 'v3', 'exports.Other = class Other {};');
    fs.writeFileSync(path.join(tmp, 'v4'), 'not a directory');

    const modules = loadVersionModules(tmp);

    expect(modules).toHaveLength(2);
    expect(modules[0]).toBe(require(path.join(tmp, 'v2', 'version.module')).VersionModule);
    expect(modules[1]).toBe(require(path.join(tmp, 'v10', 'version.module')).VersionModule);
  });

  it('req-003 returns an array for the real versions directory', () => {
    expect(Array.isArray(loadVersionModules())).toBe(true);
  });
});
