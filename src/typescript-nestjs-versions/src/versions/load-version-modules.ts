import type { Type } from '@nestjs/common';
import * as fs from 'fs';
import { Retirement } from './retirement';

const VERSION_DIR = /^v[0-9]+$/;

interface VersionFile {
  name: string;
  exports: { VersionModule?: unknown; RETIREMENT?: unknown };
}

function versionFiles(dir: string): VersionFile[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && VERSION_DIR.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .map((name) => ({ name, exports: require(`${dir}/${name}/version.module`) }));
}

export function loadVersionModules(dir: string = __dirname): Type[] {
  return versionFiles(dir)
    .map((file) => file.exports.VersionModule)
    .filter((m): m is Type => typeof m === 'function');
}

/** Maps each version folder name, such as `v1`, to the `Retirement` its module exports. */
export function loadRetirements(dir: string = __dirname): Map<string, Retirement> {
  const retirements = new Map<string, Retirement>();
  for (const file of versionFiles(dir)) {
    if (file.exports.RETIREMENT instanceof Retirement) {
      retirements.set(file.name, file.exports.RETIREMENT);
    }
  }
  return retirements;
}
