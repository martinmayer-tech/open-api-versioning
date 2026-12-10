import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';
import { InMemoryUserRepository } from '../../src/users/user.repository';
import { UserService } from '../../src/users/user.service';

async function buildApp(userService?: UserService): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule.register()] });
  if (userService) builder = builder.overrideProvider(UserService).useValue(userService);
  const moduleRef = await builder.compile();
  const app = configureApp(moduleRef.createNestApplication());
  await app.init();
  return app;
}

describe('v1 users endpoint', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-001 AC-1 returns known user in v1 shape', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/1').expect(200);
    expect(res.body).toEqual({ id: 1, name: 'Ada Lovelace' });
  });

  it('req-001 AC-2 unknown user returns USER_NOT_FOUND', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/999').expect(404);
    expect(res.body.error.code).toBe('USER_NOT_FOUND');
    expect(res.body.error.message).toEqual(expect.stringContaining('999'));
  });

  it('req-001 AC-3 non-integer id returns 400', async () => {
    await request(app.getHttpServer()).get('/api/v1/users/abc').expect(400);
  });

  it.each([
    ['/api/v1/users/1', 200],
    ['/api/v1/users/999', 404],
    ['/api/v1/users/abc', 400],
    ['/api/v1/users', 404],
  ])('0000011 req-001 AC-1 AC-2 %s carries both retirement headers', async (url, status) => {
    const res = await request(app.getHttpServer()).get(url).expect(status);
    expect(res.headers['deprecation']).toBe('@1796083200');
    expect(res.headers['sunset']).toBe('Wed, 30 Jun 2027 23:59:59 GMT');
  });
});

describe('v1 users endpoint with overridden UserService', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const repo = new InMemoryUserRepository([{ id: 5, givenName: 'Grace', familyName: 'Hopper' }]);
    app = await buildApp(new UserService(repo));
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-001 reads users only through UserService', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users/5').expect(200);
    expect(res.body).toEqual({ id: 5, name: 'Grace Hopper' });
  });
});
