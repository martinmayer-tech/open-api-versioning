import type { Type } from '@nestjs/common';
import * as fs from 'fs';

const VERSION_DIR = /^v[0-9]+$/;

export function loadVersionModules(dir: string = __dirname): Type[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && VERSION_DIR.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .map((name) => require(`${dir}/${name}/version.module`).VersionModule)
    .filter((m): m is Type => typeof m === 'function');
}
