import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';
import {
  VersionFolderError,
  loadRetirements,
  loadVersionModules,
} from '../../src/versions/load-version-modules';
import { Retirement } from '../../src/versions/retirement';

const COMMON = require.resolve('@nestjs/common');
const RETIREMENT = require.resolve('../../src/versions/retirement');

function versionSource(version: number, retirement: string): string {
  return `
const { Module, Controller, Get } = require(${JSON.stringify(COMMON)});
const { Retirement } = require(${JSON.stringify(RETIREMENT)});
class PingController { ping() { return { version: ${version} }; } }
Get()(PingController.prototype, 'ping', Object.getOwnPropertyDescriptor(PingController.prototype, 'ping'));
Controller({ path: 'ping', version: '${version}' })(PingController);
class VersionModule {}
Module({ controllers: [PingController] })(VersionModule);
exports.VersionModule = VersionModule;
${retirement}
`;
}

function writeVersion(root: string, name: string, source: string): void {
  fs.mkdirSync(path.join(root, name));
  fs.writeFileSync(path.join(root, name, 'version.module.js'), source);
}

async function buildApp(dir?: string): Promise<INestApplication> {
  const modules = [...loadVersionModules(), ...(dir ? loadVersionModules(dir) : [])];
  const retirements = new Map([...loadRetirements(), ...(dir ? loadRetirements(dir) : [])]);
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(modules)],
  }).compile();
  const app = configureApp(moduleRef.createNestApplication(), retirements);
  await app.init();
  return app;
}

describe('0000011 retirement by convention', () => {
  let tmp: string;
  let app: INestApplication;
  beforeAll(async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'retiring-'));
    writeVersion(
      tmp,
      'v3',
      versionSource(
        3,
        'exports.RETIREMENT = new Retirement(new Date(Date.UTC(2030, 0, 1)), new Date(Date.UTC(2031, 0, 1)));',
      ),
    );
    app = await buildApp(tmp);
  });
  afterAll(async () => {
    await app.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('req-002 AC-2 a version that declares RETIREMENT gets its headers', async () => {
    const res = await request(app.getHttpServer()).get('/api/v3/ping').expect(200);
    expect(res.body).toEqual({ version: 3 });
    expect(res.headers['deprecation']).toBe('@1893456000');
    expect(res.headers['sunset']).toBe('Wed, 01 Jan 2031 00:00:00 GMT');
  });

  it('0000037 req-002 a RETIREMENT that is not a Retirement stops loading', () => {
    const bad = fs.mkdtempSync(path.join(os.tmpdir(), 'retiring-'));
    try {
      writeVersion(bad, 'v4', versionSource(4, 'exports.RETIREMENT = { headers: () => ({}) };'));
      expect(() => loadRetirements(bad)).toThrow(VersionFolderError);
      expect(() => loadRetirements(bad)).toThrow('"v4"');
    } finally {
      fs.rmSync(bad, { recursive: true, force: true });
    }
  });

  it('req-002 AC-2 v1 keeps its own headers next to the new version', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/1').expect(200);
    expect(res.headers['deprecation']).toBe('@1796083200');
  });
});

describe('0000011 retirement prefix matching', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-002 AC-3 /api/v10/ carries no v1 header', async () => {
    const res = await request(app.getHttpServer()).get('/api/v10/users/1').expect(404);
    expect(res.headers['deprecation']).toBeUndefined();
  });

  it.each(['/api/v1x/users/1', '/api/v1'])('req-002 AC-3 %s carries no v1 header', async (url) => {
    const res = await request(app.getHttpServer()).get(url).expect(404);
    expect(res.headers['deprecation']).toBeUndefined();
  });

  it('req-002 AC-3 an upper-case v1 path that Express routes keeps the headers', async () => {
    const res = await request(app.getHttpServer()).get('/API/V1/users/1?x=1').expect(200);
    expect(res.headers['deprecation']).toBe('@1796083200');
  });

  it('req-002 the real versions declare only v1 as retiring', () => {
    const retirements = loadRetirements();
    expect([...retirements.keys()]).toEqual(['v1']);
    expect(retirements.get('v1')).toBeInstanceOf(Retirement);
  });
});
