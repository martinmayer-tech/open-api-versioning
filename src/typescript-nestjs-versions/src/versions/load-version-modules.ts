import type { Type } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Retirement } from './retirement';

const VERSION_DIR = /^v[1-9][0-9]*$/;

/** Thrown when a folder under the versions folder is not a valid version folder. */
export class VersionFolderError extends Error {
  constructor(folder: string, problem: string) {
    super(`Version folder ${JSON.stringify(folder)} ${problem}.`);
    this.name = 'VersionFolderError';
  }
}

interface VersionFile {
  name: string;
  module: Type;
  retirement?: Retirement;
}

function resolveVersionModule(folder: string): string | undefined {
  try {
    return require.resolve(path.join(folder, 'version.module'));
  } catch {
    return undefined;
  }
}

function loadVersion(dir: string, name: string): VersionFile {
  const file = resolveVersionModule(path.join(dir, name));
  if (file === undefined) {
    throw new VersionFolderError(name, 'has no version.module');
  }
  const exports = require(file);
  if (typeof exports.VersionModule !== 'function') {
    throw new VersionFolderError(name, 'exports no VersionModule class');
  }
  const retirement: unknown = exports.RETIREMENT;
  if (retirement !== undefined && !(retirement instanceof Retirement)) {
    throw new VersionFolderError(name, 'exports a RETIREMENT that is not a Retirement');
  }
  return { name, module: exports.VersionModule, retirement };
}

function versionFiles(dir: string): VersionFile[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const link = entries.find((entry) => entry.isSymbolicLink());
  if (link !== undefined) {
    throw new VersionFolderError(link.name, 'is a symbolic link');
  }
  const names = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const misnamed = names.find((name) => !VERSION_DIR.test(name));
  if (misnamed !== undefined) {
    throw new VersionFolderError(misnamed, 'is not named v, then 1 to 9, then digits');
  }
  if (names.length === 0) {
    throw new Error('The versions folder holds no version folder.');
  }
  return names
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .map((name) => loadVersion(dir, name));
}

export function loadVersionModules(dir: string = __dirname): Type[] {
  return versionFiles(dir).map((file) => file.module);
}

/** Maps each version folder name, such as `v1`, to the `Retirement` its module exports. */
export function loadRetirements(dir: string = __dirname): Map<string, Retirement> {
  const retirements = new Map<string, Retirement>();
  for (const file of versionFiles(dir)) {
    if (file.retirement) {
      retirements.set(file.name, file.retirement);
    }
  }
  return retirements;
}
