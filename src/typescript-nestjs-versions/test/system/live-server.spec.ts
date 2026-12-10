import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AddressInfo } from 'net';
import { performance } from 'perf_hooks';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';

describe('live server over real HTTP', () => {
  let app: INestApplication;
  let base: string;

  beforeAll(async () => {
    app = configureApp(await NestFactory.create(AppModule.register(), { logger: false }));
    await app.listen(0, '127.0.0.1');
    const { port } = app.getHttpServer().address() as AddressInfo;
    base = `http://127.0.0.1:${port}`;
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-001 v1 user 1 returns the exact body', async () => {
    const res = await fetch(`${base}/api/v1/users/1`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 1, name: 'Ada Lovelace' });
  });

  it('0000011 req-001 v1 carries the retirement headers over real HTTP', async () => {
    const res = await fetch(`${base}/api/v1/users/999`);
    expect(res.status).toBe(404);
    expect(res.headers.get('deprecation')).toBe('@1796083200');
    expect(res.headers.get('sunset')).toBe('Wed, 30 Jun 2027 23:59:59 GMT');
    await res.arrayBuffer();
  });

  it('0000011 req-001 v2 carries no retirement header over real HTTP', async () => {
    const res = await fetch(`${base}/api/v2/users/1`);
    expect(res.headers.get('deprecation')).toBeNull();
    expect(res.headers.get('sunset')).toBeNull();
    await res.arrayBuffer();
  });

  it('req-002 v2 user 1 returns the exact body', async () => {
    const res = await fetch(`${base}/api/v2/users/1`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 1, givenName: 'Ada', familyName: 'Lovelace' });
  });

  it.each(['v1', 'v2'])('req-001 req-002 %s unknown user returns USER_NOT_FOUND', async (v) => {
    const res = await fetch(`${base}/api/${v}/users/999`);
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('USER_NOT_FOUND');
    expect(body.error.message).toContain('999');
  });

  it('0000025 req-001 an out-of-range id gets 400 with nosniff and no banner over real HTTP', async () => {
    const res = await fetch(`${base}/api/v1/users/0`);
    expect(res.status).toBe(400);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-powered-by')).toBeNull();
    await res.arrayBuffer();
  });

  it('req-003 unmounted version returns 404', async () => {
    const res = await fetch(`${base}/api/v9/users/1`);
    expect(res.status).toBe(404);
    await res.arrayBuffer();
  });

  it('NFR-001 p95 of 100 sequential requests is under 50 ms', async () => {
    const durations: number[] = [];
    for (let i = 0; i < 100; i++) {
      const v = i % 2 === 0 ? 'v1' : 'v2';
      const start = performance.now();
      const res = await fetch(`${base}/api/${v}/users/1`);
      await res.arrayBuffer();
      durations.push(performance.now() - start);
      expect(res.status).toBe(200);
    }
    durations.sort((a, b) => a - b);
    expect(durations[94]).toBeLessThan(50);
  });
});
