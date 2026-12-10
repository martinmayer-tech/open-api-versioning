import { INestApplication } from '@nestjs/common';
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
