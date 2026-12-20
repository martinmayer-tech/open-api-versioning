import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  VersionFolderError,
  loadRetirements,
  loadVersionModules,
} from '../../src/versions/load-version-modules';
import { Retirement } from '../../src/versions/retirement';

const RETIREMENT = require.resolve('../../src/versions/retirement');
const MODULE = 'exports.VersionModule = class VersionModule {};';

function makeVersion(root: string, name: string, body: string): void {
  fs.mkdirSync(path.join(root, name));
  fs.writeFileSync(path.join(root, name, 'version.module.js'), body);
}

function retiring(expression: string): string {
  return `${MODULE}
const { Retirement } = require(${JSON.stringify(RETIREMENT)});
exports.RETIREMENT = ${expression};`;
}

describe('loadVersionModules', () => {
  let tmp: string;
  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'versions-'));
  });
  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  function expectFolderError(load: (dir: string) => unknown, folder: string): void {
    let caught: unknown;
    try {
      load(tmp);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(VersionFolderError);
    const message = (caught as Error).message;
    expect(message).toContain(`"${folder}"`);
    expect(message).not.toContain(tmp);
  }

  it('req-002 loads version folders in numeric order and ignores files', () => {
    for (const n of ['v2', 'v10']) makeVersion(tmp, n, MODULE);
    for (const f of ['v4', 'load-version-modules.js', 'retirement.d.ts', 'retirement.js.map']) {
      fs.writeFileSync(path.join(tmp, f), 'not a folder');
    }

    const modules = loadVersionModules(tmp);

    expect(modules).toHaveLength(2);
    expect(modules[0]).toBe(require(path.join(tmp, 'v2', 'version.module')).VersionModule);
    expect(modules[1]).toBe(require(path.join(tmp, 'v10', 'version.module')).VersionModule);
  });

  it.each(['v01', 'v0', 'beta', 'V3', 'v1x'])('req-002 AC-1 throws on a folder named %s', (name) => {
    makeVersion(tmp, 'v1', MODULE);
    makeVersion(tmp, name, MODULE);
    expectFolderError(loadVersionModules, name);
  });

  it('0000037 P3 throws on a symbolic link under the versions folder', () => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'outside-'));
    try {
      makeVersion(tmp, 'v1', MODULE);
      fs.symlinkSync(outside, path.join(tmp, 'v2'), 'dir');
      expectFolderError(loadVersionModules, 'v2');
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  it('0000037 P3 throws when require cannot resolve version.module', () => {
    fs.mkdirSync(path.join(tmp, 'v2', 'version.module.js'), { recursive: true });
    expectFolderError(loadVersionModules, 'v2');
  });

  it('0000037 P3 throws on a versions folder with no version folder', () => {
    expect(() => loadVersionModules(tmp)).toThrow('holds no version folder');
  });

  it('req-002 AC-2 throws on a folder with no version.module', () => {
    fs.mkdirSync(path.join(tmp, 'v3'));
    fs.writeFileSync(path.join(tmp, 'v3', 'other.js'), MODULE);
    expectFolderError(loadVersionModules, 'v3');
  });

  it('req-002 AC-2 throws on a module that exports no VersionModule class', () => {
    makeVersion(tmp, 'v3', 'exports.VersionModule = "not a class";');
    expectFolderError(loadVersionModules, 'v3');
  });

  it('req-002 throws on a RETIREMENT that is not a Retirement', () => {
    makeVersion(tmp, 'v4', `${MODULE}\nexports.RETIREMENT = { headers: () => ({}) };`);
    expectFolderError(loadRetirements, 'v4');
    expectFolderError(loadVersionModules, 'v4');
  });

  it('req-002 maps each retiring folder to its Retirement', () => {
    makeVersion(tmp, 'v1', MODULE);
    makeVersion(tmp, 'v2', retiring('new Retirement(new Date(0), new Date(1000))'));

    const retirements = loadRetirements(tmp);

    expect([...retirements.keys()]).toEqual(['v2']);
    expect(retirements.get('v2')).toBeInstanceOf(Retirement);
  });

  it('req-002 loads the real versions directory', () => {
    expect(loadVersionModules()).toHaveLength(2);
    expect(loadRetirements()).toBeInstanceOf(Map);
  });
});
