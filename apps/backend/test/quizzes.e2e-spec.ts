import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as schema from './../src/common/database/schema';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { QUIZ_ERROR_CODES } from './../src/quizzes/quizzes.constants';
import { setupTestApp, cleanupDatabase, getAuthCookie } from './test-utils';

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
    const testApp = await setupTestApp();
    app = testApp.app;
    db = testApp.db;

    await cleanupDatabase(db);

    authCookie = await getAuthCookie(app, testUser);
    otherAuthCookie = await getAuthCookie(app, otherUser);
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

      const [question1] = await db
        .insert(schema.questions)
        .values({
          quizId: quiz.id,
          content: 'Q1',
          category: 'Cat',
        })
        .returning();

      await db.insert(schema.options).values([
        { questionId: question1.id, content: 'Opt 1', isCorrect: true },
        { questionId: question1.id, content: 'Opt 2', isCorrect: false },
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

    beforeEach(async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Submission Quiz', description: 'Desc' })
        .returning();
      quizId = quiz.id;

      const [question] = await db
        .insert(schema.questions)
        .values({ quizId, content: 'Q1', category: 'General', pointValue: 20 })
        .returning();
      questionId = question.id;

      const [option1] = await db
        .insert(schema.options)
        .values({ questionId, content: 'Correct', isCorrect: true })
        .returning();
      correctOptionId = option1.id;

      await db
        .insert(schema.options)
        .values({ questionId, content: 'Wrong', isCorrect: false });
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
      const [otherQuestion] = await db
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
          answers: [
            { questionId: otherQuestion.id, optionId: correctOptionId },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.INVALID_QUESTION);
    });

    it('should fail with OPTION_QUESTION_MISMATCH if option belongs to another question', async () => {
      const [question2] = await db
        .insert(schema.questions)
        .values({ quizId, content: 'Q2', category: 'General' })
        .returning();
      const [option2] = await db
        .insert(schema.options)
        .values({
          questionId: question2.id,
          content: 'Q2 Opt',
          isCorrect: true,
        })
        .returning();

      const response = await request(app.getHttpServer())
        .post(`/quizzes/${quizId}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [
            { questionId, optionId: option2.id },
            { questionId: question2.id, optionId: correctOptionId },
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
      const [question] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [option] = await db
        .insert(schema.options)
        .values({ questionId: question.id, content: 'O', isCorrect: true })
        .returning();

      const submitResponse = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: question.id, optionId: option.id }],
        });

      const attemptId = submitResponse.body.result.attemptId;

      const listResponse = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts`)
        .set('Cookie', authCookie);

      expect(listResponse.status).toBe(200);
      expect(listResponse.body.result.attempts).toHaveLength(1);
      expect(listResponse.body.result.attempts[0].id).toBe(attemptId);
      expect(listResponse.body.result.attempts[0].accuracy).toBe(100);
      expect(listResponse.body.result.attempts[0].totalPointsPossible).toBeDefined();
      expect(listResponse.body.result.totalAttempts).toBe(1);
      expect(listResponse.body.result.highestScore).toBeDefined();
      expect(listResponse.body.result.averageAccuracy).toBe(100);

      const detailResponse = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', authCookie);
      expect(detailResponse.status).toBe(200);
      expect(detailResponse.body.result.result.attemptId).toBe(attemptId);
      expect(detailResponse.body.result.result.userName).toBe(testUser.name);
      expect(detailResponse.body.result.result.performanceCategory).toBeDefined();
      expect(detailResponse.body.result.result.correctCount).toBe(1);
      expect(detailResponse.body.result.result.totalQuestions).toBe(1);
      expect(detailResponse.body.result.result.accuracy).toBe(100);
      expect(detailResponse.body.result.result.totalPointsPossible).toBeDefined();

      await new Promise((resolve) => setTimeout(resolve, 4000));

      const finalDetailResponse = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', authCookie);

      expect(finalDetailResponse.body.result.result.aiInsights).toBeDefined();
      expect(
        finalDetailResponse.body.result.result.aiInsights!.length,
      ).toBeGreaterThan(0);
    });

    it("should return 403 Forbidden if trying to access another user's attempt", async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Private Quiz', description: 'Desc' })
        .returning();
      const [question] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [option] = await db
        .insert(schema.options)
        .values({ questionId: question.id, content: 'O', isCorrect: true })
        .returning();

      const submitResponse = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: question.id, optionId: option.id }],
        });

      const attemptId = submitResponse.body.result.attemptId;

      const detailResponse = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}`)
        .set('Cookie', otherAuthCookie);

      expect(detailResponse.status).toBe(403);
      expect(detailResponse.body.code).toBe(QUIZ_ERROR_CODES.ACCESS_FORBIDDEN);
    });
  });

  describe('GET /quizzes/:quizId/attempts/:attemptId/download', () => {
    it('should download attempt PDF successfully', async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'PDF Quiz', description: 'Desc' })
        .returning();
      const [question] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [option] = await db
        .insert(schema.options)
        .values({ questionId: question.id, content: 'O', isCorrect: true })
        .returning();

      const submitResponse = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: question.id, optionId: option.id }],
        });
      const attemptId = submitResponse.body.result.attemptId;

      const response = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}/download`)
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.header['content-type']).toBe('application/pdf');
      expect(response.body).toBeInstanceOf(Buffer);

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

    it("should return 403 Forbidden for downloading another user's attempt", async () => {
      const [quiz] = await db
        .insert(schema.quizzes)
        .values({ title: 'Secret Quiz', description: 'Desc' })
        .returning();
      const [question] = await db
        .insert(schema.questions)
        .values({ quizId: quiz.id, content: 'Q', category: 'Math' })
        .returning();
      const [option] = await db
        .insert(schema.options)
        .values({ questionId: question.id, content: 'O', isCorrect: true })
        .returning();

      const submitResponse = await request(app.getHttpServer())
        .post(`/quizzes/${quiz.id}/submit`)
        .set('Cookie', authCookie)
        .send({
          answers: [{ questionId: question.id, optionId: option.id }],
        });
      const attemptId = submitResponse.body.result.attemptId;

      const response = await request(app.getHttpServer())
        .get(`/quizzes/${quiz.id}/attempts/${attemptId}/download`)
        .set('Cookie', otherAuthCookie);

      expect(response.status).toBe(403);
      expect(response.body.code).toBe(QUIZ_ERROR_CODES.ACCESS_FORBIDDEN);
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
