import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/configure-app';
import { InMemoryUserRepository, USER_REPOSITORY } from '../../src/users/user.repository';

describe('v2 users endpoint', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.register()],
    }).compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });

  it('req-002 returns a known user in the v2 shape', async () => {
    const res = await request(app.getHttpServer()).get('/api/v2/users/1').expect(200);
    expect(res.body).toEqual({ id: 1, givenName: 'Ada', familyName: 'Lovelace' });
  });

  it('req-002 returns 404 error body for an unknown user', async () => {
    const res = await request(app.getHttpServer()).get('/api/v2/users/999').expect(404);
    expect(res.body.error.code).toBe('USER_NOT_FOUND');
    expect(typeof res.body.error.message).toBe('string');
    expect(res.body.error.message.length).toBeGreaterThan(0);
  });

  it('req-002 rejects a non-integer id with 400', async () => {
    await request(app.getHttpServer()).get('/api/v2/users/abc').expect(400);
  });

  it.each([
    ['/api/v2/users/1', 200],
    ['/api/v2/users/999', 404],
    ['/api/v9/users/1', 404],
  ])('0000011 req-001 AC-3 %s carries no retirement header', async (url, status) => {
    const res = await request(app.getHttpServer()).get(url).expect(status);
    expect(res.headers['deprecation']).toBeUndefined();
    expect(res.headers['sunset']).toBeUndefined();
  });

  it('req-002 reads users only through the shared UserService', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.register()],
    })
      .overrideProvider(USER_REPOSITORY)
      .useValue(
        new InMemoryUserRepository([{ id: 5, givenName: 'Grace', familyName: 'Hopper' }]),
      )
      .compile();
    const other = configureApp(moduleRef.createNestApplication());
    await other.init();
    try {
      const res = await request(other.getHttpServer()).get('/api/v2/users/5').expect(200);
      expect(res.body).toEqual({ id: 5, givenName: 'Grace', familyName: 'Hopper' });
    } finally {
      await other.close();
    }
  });
});
