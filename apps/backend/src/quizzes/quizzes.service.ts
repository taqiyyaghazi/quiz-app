import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql, eq, inArray, and } from 'drizzle-orm';
import { DRIZZLE } from '../common/database/database.module';
import * as schema from '../common/database/schema';
import { QuizDto } from './dto/quiz.dto';
import { QuizDetailDto } from './dto/quiz-detail.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizSubmitResponseDto } from './dto/quiz-submit-response.dto';
import { QuizAttemptDetailsDto } from './dto/quiz-attempt-details.dto';
import { QuizAttemptsResponseDto } from './dto/quiz-attempts-response.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PERFORMANCE_TIERS, QUIZ_ERROR_CODES } from './quizzes.constants';
import { PdfService } from './pdf.service';

@Injectable()
export class QuizzesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly eventEmitter: EventEmitter2,
    private readonly pdfService: PdfService,
  ) {}

  private getPerformanceCategory(
    correctCount: number,
    totalCount: number,
  ): string {
    if (totalCount === 0) return PERFORMANCE_TIERS.BEGINNER;
    const accuracy = (correctCount / totalCount) * 100;
    if (accuracy >= 80) return PERFORMANCE_TIERS.ADVANCED;
    if (accuracy >= 50) return PERFORMANCE_TIERS.INTERMEDIATE;
    return PERFORMANCE_TIERS.BEGINNER;
  }

  async findAll(): Promise<QuizDto[]> {
    return this.db
      .select({
        id: schema.quizzes.id,
        title: schema.quizzes.title,
        description: schema.quizzes.description,
        createdAt: schema.quizzes.createdAt,
        questionsCount: sql<number>`cast(count(${schema.questions.id}) as int)`,
      })
      .from(schema.quizzes)
      .leftJoin(
        schema.questions,
        eq(schema.quizzes.id, schema.questions.quizId),
      )
      .groupBy(schema.quizzes.id);
  }

  async findOne(id: string): Promise<QuizDetailDto> {
    const quizzes = await this.db
      .select({
        id: schema.quizzes.id,
        title: schema.quizzes.title,
        description: schema.quizzes.description,
        createdAt: schema.quizzes.createdAt,
      })
      .from(schema.quizzes)
      .where(eq(schema.quizzes.id, id))
      .limit(1);

    if (quizzes.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.QUIZ_NOT_FOUND,
      });
    }

    const quiz = quizzes[0];

    const questions = await this.db
      .select({
        id: schema.questions.id,
        content: schema.questions.content,
        category: schema.questions.category,
        pointValue: schema.questions.pointValue,
      })
      .from(schema.questions)
      .where(eq(schema.questions.quizId, id));

    const questionsList = [];

    if (questions.length > 0) {
      const questionIds = questions.map((q) => q.id);

      const options = await this.db
        .select({
          id: schema.options.id,
          questionId: schema.options.questionId,
          content: schema.options.content,
        })
        .from(schema.options)
        .where(inArray(schema.options.questionId, questionIds));

      const optionsByQuestionId: Record<string, typeof options> = {};
      for (const option of options) {
        if (!optionsByQuestionId[option.questionId]) {
          optionsByQuestionId[option.questionId] = [];
        }
        optionsByQuestionId[option.questionId].push(option);
      }

      for (const q of questions) {
        questionsList.push({
          id: q.id,
          content: q.content,
          category: q.category,
          pointValue: q.pointValue,
          options: (optionsByQuestionId[q.id] || []).map((opt) => ({
            id: opt.id,
            content: opt.content,
          })),
        });
      }
    }

    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      createdAt: quiz.createdAt,
      questions: questionsList,
    };
  }

  async submitQuiz(
    quizId: string,
    userId: string,
    dto: SubmitQuizDto,
  ): Promise<QuizSubmitResponseDto> {
    const quizExists = await this.db
      .select({ id: schema.quizzes.id })
      .from(schema.quizzes)
      .where(eq(schema.quizzes.id, quizId))
      .limit(1);

    if (quizExists.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.QUIZ_NOT_FOUND,
      });
    }

    const questions = await this.db
      .select({
        id: schema.questions.id,
        pointValue: schema.questions.pointValue,
      })
      .from(schema.questions)
      .where(eq(schema.questions.quizId, quizId));

    if (questions.length === 0) {
      throw new BadRequestException({
        code: QUIZ_ERROR_CODES.QUIZ_HAS_NO_QUESTIONS,
      });
    }

    const quizQuestionIds = new Set(questions.map((q) => q.id));
    const submittedQuestionIds = new Set(dto.answers.map((a) => a.questionId));

    const seenQuestions = new Set<string>();
    for (const answer of dto.answers) {
      if (seenQuestions.has(answer.questionId)) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.DUPLICATE_ANSWERS,
        });
      }
      seenQuestions.add(answer.questionId);
    }

    for (const answer of dto.answers) {
      if (!quizQuestionIds.has(answer.questionId)) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.INVALID_QUESTION,
        });
      }
    }

    const allAnswered = questions.every((q) => submittedQuestionIds.has(q.id));
    if (!allAnswered || submittedQuestionIds.size !== questions.length) {
      throw new BadRequestException({
        code: QUIZ_ERROR_CODES.UNANSWERED_QUESTIONS,
      });
    }

    const questionIds = Array.from(quizQuestionIds);
    const options = await this.db
      .select({
        id: schema.options.id,
        questionId: schema.options.questionId,
        isCorrect: schema.options.isCorrect,
      })
      .from(schema.options)
      .where(inArray(schema.options.questionId, questionIds));

    const optionsMap = new Map<string, (typeof options)[0]>();
    for (const option of options) {
      optionsMap.set(option.id, option);
    }

    for (const answer of dto.answers) {
      const option = optionsMap.get(answer.optionId);
      if (!option) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.INVALID_OPTION,
        });
      }
      if (option.questionId !== answer.questionId) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.OPTION_QUESTION_MISMATCH,
        });
      }
    }

    const questionMap = new Map<string, (typeof questions)[0]>();
    for (const q of questions) {
      questionMap.set(q.id, q);
    }

    const correctOptionsByQuestion = new Map<string, string>();
    for (const option of options) {
      if (option.isCorrect) {
        correctOptionsByQuestion.set(option.questionId, option.id);
      }
    }

    let totalScore = 0;
    const processedAnswers = dto.answers.map((answer) => {
      const option = optionsMap.get(answer.optionId)!;
      const question = questionMap.get(answer.questionId)!;
      const isCorrect = option.isCorrect;

      if (isCorrect) {
        totalScore += question.pointValue;
      }

      return {
        questionId: answer.questionId,
        optionId: answer.optionId,
        isCorrect,
        correctOptionId: correctOptionsByQuestion.get(answer.questionId) || '',
      };
    });

    const result = await this.db.transaction(async (transaction) => {
      const [attempt] = await transaction
        .insert(schema.quizAttempts)
        .values({
          userId,
          quizId,
          totalScore,
        })
        .returning();

      const answerInserts = processedAnswers.map((answer) => ({
        attemptId: attempt.id,
        questionId: answer.questionId,
        optionId: answer.optionId,
        isCorrect: answer.isCorrect,
      }));

      await transaction.insert(schema.quizAttemptAnswers).values(answerInserts);

      return {
        attemptId: attempt.id,
      };
    });

    this.eventEmitter.emit('quiz.submitted', {
      attemptId: result.attemptId,
      userId,
      quizId,
    });

    return result;
  }

  async getAttemptDetails(
    quizId: string,
    attemptId: string,
    userId: string,
  ): Promise<QuizAttemptDetailsDto> {
    const attemptResult = await this.db
      .select({
        id: schema.quizAttempts.id,
        quizId: schema.quizAttempts.quizId,
        userId: schema.quizAttempts.userId,
        userName: schema.users.name,
        totalScore: schema.quizAttempts.totalScore,
        completedAt: schema.quizAttempts.completedAt,
      })
      .from(schema.quizAttempts)
      .innerJoin(schema.users, eq(schema.quizAttempts.userId, schema.users.id))
      .where(
        and(
          eq(schema.quizAttempts.id, attemptId),
          eq(schema.quizAttempts.quizId, quizId),
        ),
      )
      .limit(1);

    if (attemptResult.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.ATTEMPT_NOT_FOUND,
      });
    }

    const attempt = attemptResult[0];

    if (attempt.userId !== userId) {
      throw new ForbiddenException({
        code: QUIZ_ERROR_CODES.ACCESS_FORBIDDEN,
      });
    }

    const quizDetail = await this.findOne(quizId);

    const answersData = await this.db
      .select({
        questionId: schema.quizAttemptAnswers.questionId,
        optionId: schema.quizAttemptAnswers.optionId,
        isCorrect: schema.quizAttemptAnswers.isCorrect,
      })
      .from(schema.quizAttemptAnswers)
      .where(eq(schema.quizAttemptAnswers.attemptId, attemptId));

    const correctOptions = await this.db
      .select({
        id: schema.options.id,
        questionId: schema.options.questionId,
      })
      .from(schema.options)
      .where(
        and(
          inArray(
            schema.options.questionId,
            quizDetail.questions.map((q) => q.id),
          ),
          eq(schema.options.isCorrect, true),
        ),
      );

    const answers = answersData.map((answer) => ({
      questionId: answer.questionId,
      optionId: answer.optionId,
      isCorrect: answer.isCorrect,
      correctOptionId: correctOptions.find(
        (o) => o.questionId === answer.questionId,
      )?.id,
    }));

    const correctAnswersCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestionsCount = quizDetail.questions.length;

    const categoryStats: Record<
      string,
      { score: number; totalPossibleScore: number }
    > = {};

    for (const question of quizDetail.questions) {
      const category = question.category || 'General';
      const userAnswer = answers.find((a) => a.questionId === question.id);

      if (!categoryStats[category]) {
        categoryStats[category] = { score: 0, totalPossibleScore: 0 };
      }

      categoryStats[category].totalPossibleScore += question.pointValue;
      if (userAnswer?.isCorrect) {
        categoryStats[category].score += question.pointValue;
      }
    }

    const categoryPerformance = Object.entries(categoryStats).map(
      ([categoryName, stats]) => ({
        categoryName,
        score: stats.score,
        totalPossibleScore: stats.totalPossibleScore,
        percentage:
          stats.totalPossibleScore > 0
            ? Math.round((stats.score / stats.totalPossibleScore) * 100)
            : 0,
      }),
    );

    const aiInsights = await this.db
      .select({
        id: schema.aiInsights.id,
        type: schema.aiInsights.type,
        title: schema.aiInsights.title,
        content: schema.aiInsights.content,
        icon: schema.aiInsights.icon,
      })
      .from(schema.aiInsights)
      .where(eq(schema.aiInsights.attemptId, attemptId));

    return {
      result: {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        userId: attempt.userId,
        userName: attempt.userName,
        totalScore: attempt.totalScore,
        completedAt: attempt.completedAt,
        answers,
        performanceCategory: this.getPerformanceCategory(
          correctAnswersCount,
          totalQuestionsCount,
        ),
        correctCount: correctAnswersCount,
        totalQuestions: totalQuestionsCount,
        accuracy:
          totalQuestionsCount > 0
            ? Math.round((correctAnswersCount / totalQuestionsCount) * 100)
            : 0,
        totalPointsPossible: quizDetail.questions.reduce(
          (sum, q) => sum + q.pointValue,
          0,
        ),
        categoryPerformance,
        aiInsights: aiInsights.length > 0 ? aiInsights : undefined,
      },
      quizDetail,
    };
  }

  async getAttempts(
    quizId: string,
    userId: string,
  ): Promise<QuizAttemptsResponseDto> {
    const quizzes = await this.db
      .select({ id: schema.quizzes.id })
      .from(schema.quizzes)
      .where(eq(schema.quizzes.id, quizId))
      .limit(1);

    if (quizzes.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.QUIZ_NOT_FOUND,
      });
    }

    const rows = await this.db
      .select({
        id: schema.quizAttempts.id,
        quizId: schema.quizAttempts.quizId,
        userId: schema.quizAttempts.userId,
        totalScore: schema.quizAttempts.totalScore,
        completedAt: schema.quizAttempts.completedAt,
        correctAnswersCount: sql<number>`cast(count(case when ${schema.quizAttemptAnswers.isCorrect} = true then 1 end) as int)`,
        totalQuestionsCount: sql<number>`cast(count(${schema.quizAttemptAnswers.id}) as int)`,
      })
      .from(schema.quizAttempts)
      .leftJoin(
        schema.quizAttemptAnswers,
        eq(schema.quizAttempts.id, schema.quizAttemptAnswers.attemptId),
      )
      .where(
        and(
          eq(schema.quizAttempts.quizId, quizId),
          eq(schema.quizAttempts.userId, userId),
        ),
      )
      .groupBy(schema.quizAttempts.id)
      .orderBy(sql`${schema.quizAttempts.completedAt} desc`);

    const quiz = await this.findOne(quizId);
    const totalPointsPossible = quiz.questions.reduce(
      (sum, q) => sum + q.pointValue,
      0,
    );

    const attempts = rows.map((row) => ({
      ...row,
      accuracy:
        row.totalQuestionsCount > 0
          ? Math.round((row.correctAnswersCount / row.totalQuestionsCount) * 100)
          : 0,
      totalPointsPossible,
      performanceCategory: this.getPerformanceCategory(
        row.correctAnswersCount,
        row.totalQuestionsCount,
      ),
    }));

    const totalAttempts = attempts.length;
    const highestScore =
      totalAttempts > 0 ? Math.max(...attempts.map((a) => a.totalScore)) : 0;
    const averageAccuracy =
      totalAttempts > 0
        ? Math.round(
            attempts.reduce((sum, a) => sum + a.accuracy, 0) / totalAttempts,
          )
        : 0;

    return {
      attempts,
      totalAttempts,
      highestScore,
      averageAccuracy,
      totalPointsPossible,
    };
  }

  async generateAttemptPdf(
    quizId: string,
    attemptId: string,
    userId: string,
  ): Promise<Buffer> {
    const attemptDetails = await this.getAttemptDetails(
      quizId,
      attemptId,
      userId,
    );
    return this.pdfService.generateAttemptPdf(attemptDetails);
  }
}
