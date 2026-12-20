import { INestApplication } from '@nestjs/common';
import { AddressInfo, connect } from 'net';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';

// 0000025 REQ-001: nosniff and no X-Powered-By on every response, and bounded ids.
describe('reduced surface', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.register()] }).compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['/api/v1/users/1', 200],
    ['/api/v2/users/1', 200],
    ['/api/v1/users/abc', 400],
    ['/api/v2/users/0', 400],
    ['/api/v1/users/999', 404],
    ['/api/v9/users/1', 404],
    ['/nothing', 404],
  ])('req-001 AC-1 %s carries nosniff and no X-Powered-By', async (path, status) => {
    const res = await request(app.getHttpServer()).get(path).expect(status);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it.each(['v1', 'v2'])('req-001 AC-2 %s rejects ids outside 1 to 2147483647 with 400', async (version) => {
    for (const id of ['0', '-1', '2147483648', '9007199254740993']) {
      const res = await request(app.getHttpServer()).get(`/api/${version}/users/${id}`);
      expect(res.status).toBe(400);
      expect(res.body.statusCode).toBe(400);
    }
  });

  it.each(['v1', 'v2'])('req-001 AC-2 %s takes the upper bound as a valid id', async (version) => {
    const res = await request(app.getHttpServer()).get(`/api/${version}/users/2147483647`).expect(404);
    expect(res.body.error.code).toBe('USER_NOT_FOUND');
  });
});

// 0000037 REQ-001: a foreign or doubled Host gets a JSON 400 that keeps the hardening headers.
describe('host allowlist', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.register()] }).compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.listen(0, '127.0.0.1');
  });
  afterAll(async () => {
    await app.close();
  });

  const foreign = [
    'attacker.example',
    'attacker.example:3000',
    'localhost.attacker.example',
    '127.0.0.1.nip.io',
    'localhost:0',
    'localhost:65536',
    'localhost:03000',
    'localhost:',
    '::1',
    '127.0.0.2',
    '',
  ];

  it.each(foreign)('req-001 AC-1 Host %p gets a JSON 400 with nosniff', async (host) => {
    const res = await request(app.getHttpServer()).get('/api/v2/users/1').set('Host', host).expect(400);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(res.body).toEqual({
      error: { code: 'HOST_NOT_ALLOWED', message: 'The Host header is not a loopback name.' },
    });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['deprecation']).toBeUndefined();
  });

  it.each(foreign)('req-001 AC-1 Host %p on v1 keeps the retirement headers', async (host) => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/1').set('Host', host).expect(400);
    expect(res.body.error.code).toBe('HOST_NOT_ALLOWED');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['deprecation']).toBe('@1796083200');
    expect(res.headers['sunset']).toBe('Wed, 30 Jun 2027 23:59:59 GMT');
  });

  it.each(['localhost', 'localhost:3000', 'LocalHost:1', '127.0.0.1', '127.0.0.1:65535', '[::1]', '[::1]:3000'])(
    'req-001 AC-2 Host %s reaches the v1 user',
    async (host) => {
      const res = await request(app.getHttpServer()).get('/api/v1/users/1').set('Host', host).expect(200);
      expect(res.body).toEqual({ id: 1, name: 'Ada Lovelace' });
    },
  );

  // supertest folds headers into one, so a raw socket sends the second Host.
  function rawGet(hosts: string[]): Promise<string> {
    const { port } = app.getHttpServer().address() as AddressInfo;
    const lines = ['GET /api/v1/users/1 HTTP/1.1', ...hosts.map((h) => `Host: ${h}`), 'Connection: close', '', ''];
    return new Promise((resolve, reject) => {
      const socket = connect(port, '127.0.0.1', () => socket.write(lines.join('\r\n')));
      let data = '';
      socket.setEncoding('utf8');
      socket.on('data', (chunk: string) => (data += chunk));
      socket.on('end', () => resolve(data));
      socket.on('error', reject);
      socket.on('close', () => socket.destroy());
    });
  }

  it('req-001 AC-3 one loopback Host over a raw socket answers 200', async () => {
    expect(await rawGet(['localhost'])).toMatch(/^HTTP\/1\.1 200 /);
  });

  it.each([
    [['localhost', 'attacker.example']],
    [['attacker.example', 'localhost']],
    [['localhost', 'localhost']],
  ])('req-001 AC-3 two Host headers %p answer 400', async (hosts) => {
    const reply = await rawGet(hosts);
    expect(reply).toMatch(/^HTTP\/1\.1 400 /);
    expect(reply).toMatch(/HOST_NOT_ALLOWED/);
    expect(reply.toLowerCase()).toMatch(/x-content-type-options: nosniff/);
  });
});
