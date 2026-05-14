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
      await request(app.getHttpServer()).post('/auth/register').send(validUser);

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

  describe('/auth/login (POST)', () => {
    const credentials = {
      email: 'login@example.com',
      password: 'password123',
    };

    beforeEach(async () => {
      await request(app.getHttpServer()).post('/auth/register').send({
        name: 'Login User',
        email: credentials.email,
        password: credentials.password,
      });
    });

    it('should login successfully and set accessToken cookie (200)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(credentials);

      expect(response.status).toBe(200);
      expect(response.get('Set-Cookie')).toBeDefined();
      expect(response.get('Set-Cookie')[0]).toContain('accessToken=');
    });

    it('should fail if user not found (400)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'notfound@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'USER_NOT_FOUND',
      });
    });

    it('should fail with invalid credentials (400)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: credentials.email,
          password: 'wrongpassword',
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'INVALID_CREDENTIALS',
      });
    });

    it('should fail with VALIDATION_ERROR if email format is invalid', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should fail with VALIDATION_ERROR if password is too short', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: credentials.email,
          password: '123',
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
      });
    });
  });

  describe('/auth/me (GET)', () => {
    const user = {
      name: 'Profile User',
      email: 'profile@example.com',
      password: 'password123',
    };

    beforeEach(async () => {
      await request(app.getHttpServer()).post('/auth/register').send(user);
    });

    it('should return user profile when logged in (200)', async () => {
      // 1. Login to get cookie
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: user.email, password: user.password });

      const cookie = loginResponse.get('Set-Cookie');

      // 2. Request profile with cookie
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Cookie', cookie);

      expect(response.status).toBe(200);
      expect(response.body.result).toMatchObject({
        name: user.name,
        email: user.email,
      });
    });

    it('should fail if not logged in (401)', async () => {
      const response = await request(app.getHttpServer()).get('/auth/me');

      expect(response.status).toBe(401);
    });

    it('should fail if invalid token provided (401)', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Cookie', ['accessToken=invalid-token']);

      expect(response.status).toBe(401);
    });
  });

  describe('/auth/logout (POST)', () => {
    it('should clear accessToken cookie on logout (200)', async () => {
      const response = await request(app.getHttpServer()).post('/auth/logout');

      expect(response.status).toBe(200);
      expect(response.get('Set-Cookie')).toBeDefined();
      // Check if Set-Cookie contains accessToken with expiration/clear flag
      // Usually it's accessToken=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT
      const setCookie = response.get('Set-Cookie')[0];
      expect(setCookie).toContain('accessToken=;');
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
