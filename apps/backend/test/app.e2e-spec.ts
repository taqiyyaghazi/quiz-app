import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { setupTestApp } from './test-utils';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testApp = await setupTestApp();
    app = testApp.app;
  });

  it('unmapped routes return 404 NOT_FOUND', () => {
    return request(app.getHttpServer())
      .get('/non-existent-route')
      .expect(404)
      .expect({ code: 'NOT_FOUND' });
  });

  afterAll(async () => {
    await app.close();
  });
});
