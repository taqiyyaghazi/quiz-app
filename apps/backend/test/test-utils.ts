import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app';
import { DRIZZLE } from '../src/common/database/database.module';
import * as schema from '../src/common/database/schema';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as dotenv from 'dotenv';
import * as path from 'path';
import request from 'supertest';

dotenv.config({ path: path.join(__dirname, '..', 'test.env') });
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'mock_key';

export type TestApp = {
  app: INestApplication;
  db: NodePgDatabase<typeof schema>;
};

export async function setupTestApp(): Promise<TestApp> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication({ logger: false });
  await configureApp(app);
  await app.init();

  const db = app.get<NodePgDatabase<typeof schema>>(DRIZZLE);

  return { app, db };
}

export async function cleanupDatabase(db: NodePgDatabase<typeof schema>) {
  await db.delete(schema.options);
  await db.delete(schema.questions);
  await db.delete(schema.quizAttempts);
  await db.delete(schema.quizzes);
  await db.delete(schema.users);
}

export async function getAuthCookie(
  app: INestApplication,
  user: { email: string; password: string; name?: string },
): Promise<string[]> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({
      name: user.name || 'Test User',
      email: user.email,
      password: user.password,
    });

  const loginRes = await request(app.getHttpServer()).post('/auth/login').send({
    email: user.email,
    password: user.password,
  });

  return loginRes.get('Set-Cookie');
}
