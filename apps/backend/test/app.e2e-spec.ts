import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    await configureApp(app);

    await app.init();
  });

  it('unmapped routes return 404 NOT_FOUND', () => {
    return request(app.getHttpServer())
      .get('/non-existent-route')
      .expect(404)
      .expect({ code: 'NOT_FOUND' });
  });

  it('/auth/register (POST) fails with empty payload', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({})
      .expect(400)
      .expect({ code: 'VALIDATION_ERROR' });
  });

  afterEach(async () => {
    await app.close();
  });
});
