import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app';
import { DRIZZLE } from './../src/common/database/database.module';
import * as schema from './../src/common/database/schema';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load test environment variables
dotenv.config({ path: path.join(__dirname, '..', 'test.env') });

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let db: NodePgDatabase<typeof schema>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ logger: false });
    await configureApp(app);
    await app.init();

    db = app.get<NodePgDatabase<typeof schema>>(DRIZZLE);
  });

  beforeEach(async () => {
    await db.delete(schema.users);
  });

  describe('/auth/register (POST)', () => {
    const validUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register a new user successfully (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(validUser);

      expect(response.status).toBe(201);
    });

    it('should fail if email is already registered (400)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(validUser);

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(validUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'EMAIL_ALREADY_REGISTERED',
      });
    });

    it('should fail with VALIDATION_ERROR if name is missing', async () => {
      const { name, ...invalidUser } = validUser;
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should fail with VALIDATION_ERROR if email is missing', async () => {
      const { email, ...invalidUser } = validUser;
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should fail with VALIDATION_ERROR if email format is invalid', async () => {
      const invalidUser = { ...validUser, email: 'invalid-email' };
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should fail with VALIDATION_ERROR if password is missing', async () => {
      const { password, ...invalidUser } = validUser;
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should fail with VALIDATION_ERROR if password is too short', async () => {
      const invalidUser = { ...validUser, password: '123' };
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
