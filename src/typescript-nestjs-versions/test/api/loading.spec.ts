import { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';
import { InMemoryUserRepository } from '../../src/users/user.repository';
import { UserService } from '../../src/users/user.service';
import {
  VersionFolderError,
  loadVersionModules,
} from '../../src/versions/load-version-modules';

const COMMON = require.resolve('@nestjs/common');

function pingModuleSource(version: number): string {
  return `
const { Module, Controller, Get } = require(${JSON.stringify(COMMON)});
class PingController { ping() { return { version: ${version} }; } }
Get()(PingController.prototype, 'ping', Object.getOwnPropertyDescriptor(PingController.prototype, 'ping'));
Controller({ path: 'ping', version: '${version}' })(PingController);
class VersionModule {}
Module({ controllers: [PingController] })(VersionModule);
exports.VersionModule = VersionModule;
`;
}

function writeVersion(root: string, name: string, source: string): void {
  fs.mkdirSync(path.join(root, name));
  fs.writeFileSync(path.join(root, name, 'version.module.js'), source);
}

async function buildApp(
  modules: Type[],
  userService?: UserService,
): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule.register(modules)] });
  if (userService) builder = builder.overrideProvider(UserService).useValue(userService);
  const app = configureApp((await builder.compile()).createNestApplication());
  await app.init();
  return app;
}

describe('version module loading', () => {
  let tmp: string;
  beforeAll(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'versions-'));
    writeVersion(tmp, 'v3', pingModuleSource(3));
  });
  afterAll(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('req-003 AC-1 a new version folder mounts itself', async () => {
    const extra = loadVersionModules(tmp);
    expect(extra).toHaveLength(1);
    const app = await buildApp([...loadVersionModules(), ...extra]);
    try {
      const res = await request(app.getHttpServer()).get('/api/v3/ping').expect(200);
      expect(res.body).toEqual({ version: 3 });
      await request(app.getHttpServer()).get('/api/v1/users/1').expect(200);
      await request(app.getHttpServer()).get('/api/v2/users/1').expect(200);
    } finally {
      await app.close();
    }
  });

  it('0000037 req-002 AC-1 a non-matching folder name stops loading', () => {
    const bad = fs.mkdtempSync(path.join(os.tmpdir(), 'versions-'));
    try {
      writeVersion(bad, 'v3', pingModuleSource(3));
      writeVersion(bad, 'beta', pingModuleSource(4));
      expect(() => loadVersionModules(bad)).toThrow(VersionFolderError);
      expect(() => loadVersionModules(bad)).toThrow('"beta"');
    } finally {
      fs.rmSync(bad, { recursive: true, force: true });
    }
  });
});

describe('version module loading on the real versions', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await buildApp(loadVersionModules());
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-003 AC-2 unmounted version returns 404', async () => {
    await request(app.getHttpServer()).get('/api/v9/users/1').expect(404);
  });
});

describe('req-003 AC-3 one override replaces the service for all versions', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const repo = new InMemoryUserRepository([{ id: 5, givenName: 'Grace', familyName: 'Hopper' }]);
    app = await buildApp(loadVersionModules(), new UserService(repo));
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-003 AC-3 v1 uses the replacement service', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/5').expect(200);
    expect(res.body).toEqual({ id: 5, name: 'Grace Hopper' });
  });

  it('req-003 AC-3 v2 uses the replacement service', async () => {
    const res = await request(app.getHttpServer()).get('/api/v2/users/5').expect(200);
    expect(res.body).toEqual({ id: 5, givenName: 'Grace', familyName: 'Hopper' });
  });
});

describe('req-003 version folder isolation', () => {
  const versionsDir = path.join(__dirname, '..', '..', 'src', 'versions');
  const sources = (v: string): string[] =>
    fs
      .readdirSync(path.join(versionsDir, v))
      .filter((f) => f.endsWith('.ts'))
      .map((f) => fs.readFileSync(path.join(versionsDir, v, f), 'utf8'));

  it.each([
    ['v1', 'v2'],
    ['v2', 'v1'],
  ])('req-003 %s files never reference %s', (own, other) => {
    const files = sources(own);
    expect(files.length).toBeGreaterThan(0);
    for (const text of files) {
      expect(text).not.toContain(`/${other}/`);
      expect(text).not.toContain(`../${other}`);
    }
  });
});
