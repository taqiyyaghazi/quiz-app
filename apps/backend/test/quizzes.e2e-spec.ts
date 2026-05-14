import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app';
import { DRIZZLE } from './../src/common/database/database.module';
import * as schema from './../src/common/database/schema';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { QUIZ_ERROR_CODES } from './../src/quizzes/quizzes.constants';

dotenv.config({ path: path.join(__dirname, '..', 'test.env') });
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'mock_key';

describe('QuizzesController (e2e)', () => {
  let app: INestApplication;
  let db: NodePgDatabase<typeof schema>;
  let authCookie: string[];
  let otherAuthCookie: string[];

  const testUser = {
    name: 'Quiz Tester',
    email: 'quiz-tester@example.com',
    password: 'password123',
  };

  const otherUser = {
    name: 'Other User',
    email: 'other@example.com',
    password: 'password123',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ logger: false });
    await configureApp(app);
    await app.init();

    db = app.get<NodePgDatabase<typeof schema>>(DRIZZLE);

    await db.delete(schema.users);

    // Register & Login Test User
    await request(app.getHttpServer()).post('/auth/register').send(testUser);
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    authCookie = loginRes.get('Set-Cookie');

    // Register & Login Other User
    await request(app.getHttpServer()).post('/auth/register').send(otherUser);
    const otherLoginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: otherUser.email, password: otherUser.password });
    otherAuthCookie = otherLoginRes.get('Set-Cookie');
  });

  beforeEach(async () => {
    await db.delete(schema.quizAttempts);
    await db.delete(schema.quizzes);
  });

  describe('GET /quizzes', () => {
    it('should fail if not authenticated (401)', async () => {
      const response = await request(app.getHttpServer()).get('/quizzes');
      expect(response.status).toBe(401);
    });

    it('should return an empty list if no quizzes exist (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/quizzes')
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.body.result).toEqual([]);
    });

    it('should return a list of quizzes (200)', async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({
          title: 'Test Quiz',
          description: 'Test Description',
          duration: 15,
        })
        .returning();

      await db.insert(schema.questions).values({
        quizId: quiz.id,
        content: 'Question 1',
        category: 'General',
        pointValue: 10,
      });

      const response = await request(app.getHttpServer())
        .get('/quizzes')
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.body.result).toHaveLength(1);
      expect(response.body.result[0]).toMatchObject({
        id: quiz.id,
        title: 'Test Quiz',
        questionsCount: 1,
      });
    });
  });

  describe('GET /quizzes/:id', () => {
    it('should return 404 for non-existent quiz', async () => {
      const response = await request(app.getHttpServer())
        .get('/quizzes/550e8400-e29b-41d4-a716-446655440000')
        .set('Cookie', authCookie);

      expect(response.status).toBe(404);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.QUIZ_NOT_FOUND);
    });

    it('should return quiz details with questions and options', async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({
          title: 'Detailed Quiz',
          description: 'Desc',
        })
        .returning();

      const [q1] = await db
        .insert(schema.questions)
        .values({
          quizId: quiz.id,
          content: 'Q1',
          category: 'Cat',
        })
        .returning();

      await db.insert(schema.options).values([
        { questionId: q1.id, content: 'Opt 1', isCorrect: true },
        { questionId: q1.id, content: 'Opt 2', isCorrect: false },
      ]);

      const response = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}`)
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.body.result.id).toBe(quiz.id);
      expect(response.body.result.questions).toHaveLength(1);
      expect(response.body.result.questions[0].options).toHaveLength(2);
      expect(
        response.body.result.questions[0].options[0].isCorrect,
      ).toBeUndefined();
    });
  });

  describe('POST /quizzes/:id/submit', () => {
    let quizId: string;
    let questionId: string;
    let correctOptionId: string;
    let wrongOptionId: string;

    beforeEach(async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Submission Quiz', description: 'Desc' })
        .returning();
      quizId = quiz.id;

      const [q] = await db
        .insert(schema.questions)
        .values({ quizId, content: 'Q1', category: 'General', pointValue: 20 })
        .returning();
      questionId = q.id;

      const [o1] = await db
        .insert(schema.options)
        .values({ questionId, content: 'Correct', isCorrect: true })
        .returning();
      correctOptionId = o1.id;

      const [o2] = await db
        .insert(schema.options)
        .values({ questionId, content: 'Wrong', isCorrect: false })
        .returning();
      wrongOptionId = o2.id;
    });

    it('should submit successfully and calculate score', async () => {
      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId, optionId: correctOptionId }],
        });

      expect(response.status).toBe(201);
      expect(response.body.result.attemptId).toBeDefined();

      const [attempt] = await db
        .select()
        .from(schema.quizAttempts)
        .where(eq(schema.quizAttempts.id, response.body.result.attemptId));
      expect(attempt.totalScore).toBe(20);
    });

    it('should fail with UNANSWERED_QUESTIONS if an answer is missing', async () => {
      await db
        .insert(schema.questions)
        .values({ quizId, content: 'Q2', category: 'General' });

      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId, optionId: correctOptionId }],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.UNANSWERED_QUESTIONS);
    });

    it('should fail with DUPLICATE_ANSWERS if same question is answered twice', async () => {
      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [
            { questionId, optionId: correctOptionId },
            { questionId, optionId: correctOptionId },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.DUPLICATE_ANSWERS);
    });

    it('should fail with INVALID_QUESTION if question belongs to another quiz', async () => {
      const [otherQuiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Other Quiz', description: 'Desc' })
        .returning();
      const [otherQ] = await db
        .insert(schema.questions)
        .values({
          quizId: otherQuiz.id,
          content: 'Other Q',
          category: 'Other',
        })
        .returning();

      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: otherQ.id, optionId: correctOptionId }],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.INVALID_QUESTION);
    });

    it('should fail with OPTION_QUESTION_MISMATCH if option belongs to another question', async () => {
      const [q2] = await db
        .insert(schema.questions)
        .values({ quizId, content: 'Q2', category: 'General' })
        .returning();
      const [o2] = await db
        .insert(schema.options)
        .values({ questionId: q2.id, content: 'Q2 Opt', isCorrect: true })
        .returning();

      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [
            { questionId, optionId: o2.id }, // Correct option for Q2 being used for Q1
            { questionId: q2.id, optionId: correctOptionId }, // Correct option for Q1 being used for Q2
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe(
        QUIZ_ERROR_CODES.OPTION_QUESTION_MISMATCH,
      );
    });
  });

  describe('GET /quizzes/:id/attempts and Details', () => {
    it('should list attempts and return attempt details', async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Attempt Quiz', description: 'Desc' })
        .returning();
      const [q] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [o] = await db
        .insert(schema.options)
        .values({ questionId: q.id, content: 'O', isCorrect: true })
        .returning();

      const submitRes = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: q.id, optionId: o.id }],
        });

      const attemptId = submitRes.body.result.attemptId;

      const listRes = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts`)
        .set('Cookie', authCookie);

      expect(listRes.status).toBe(200);
      expect(listRes.body.result).toHaveLength(1);
      expect(listRes.body.result[0].id).toBe(attemptId);

      const detailRes = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', authCookie);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.result.result.attemptId).toBe(attemptId);
      expect(detailRes.body.result.result.performanceCategory).toBeDefined();

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const finalDetailRes = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', authCookie);

      expect(finalDetailRes.body.result.result.aiInsights).toBeDefined();
      expect(
        finalDetailRes.body.result.result.aiInsights!.length,
      ).toBeGreaterThan(0);
    });

    it("should return 404 if trying to access another user's attempt", async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Private Quiz', description: 'Desc' })
        .returning();
      const [q] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [o] = await db
        .insert(schema.options)
        .values({ questionId: q.id, content: 'O', isCorrect: true })
        .returning();

      // User 1 submits
      const submitRes = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: q.id, optionId: o.id }],
        });

      const attemptId = submitRes.body.result.attemptId;

      // User 2 tries to access it
      const detailRes = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', otherAuthCookie);

      expect(detailRes.status).toBe(404);
      expect(detailRes.body.code).toBe(QUIZ_ERROR_CODES.ATTEMPT_NOT_FOUND);
    });
  });

  describe('GET /quizzes/:quizId/attempts/:attemptId/download', () => {
    it('should download attempt PDF successfully', async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'PDF Quiz', description: 'Desc' })
        .returning();
      const [q] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [o] = await db
        .insert(schema.options)
        .values({ questionId: q.id, content: 'O', isCorrect: true })
        .returning();

      const submitRes = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: q.id, optionId: o.id }],
        });
      const attemptId = submitRes.body.result.attemptId;

      const response = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}/download`)
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.header['content-type']).toBe('application/pdf');
      expect(response.body).toBeInstanceOf(Buffer);
      // PDF header should start with %PDF
      expect(response.body.toString('utf-8', 0, 4)).toBe('%PDF');
    });

    it('should return 404 for downloading non-existent attempt', async () => {
      const response = await request(app.getHttpServer())
        .get(
          '/quizzes/550e8400-e29b-41d4-a716-446655440000/attempts/550e8400-e29b-41d4-a716-446655440001/download',
        )
        .set('Cookie', authCookie);

      expect(response.status).toBe(404);
    });

    it("should return 404 for downloading another user's attempt", async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Secret Quiz', description: 'Desc' })
        .returning();
      const [q] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [o] = await db
        .insert(schema.options)
        .values({ questionId: q.id, content: 'O', isCorrect: true })
        .returning();

      const submitRes = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: q.id, optionId: o.id }],
        });
      const attemptId = submitRes.body.result.attemptId;

      const response = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}/download`)
        .set('Cookie', otherAuthCookie);

      expect(response.status).toBe(404);
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
