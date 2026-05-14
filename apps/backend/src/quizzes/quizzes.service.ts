import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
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
import { QuizAttemptItemDto } from './dto/quiz-attempt-item.dto';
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
        duration: schema.quizzes.duration,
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
    const quizzesResult = await this.db
      .select({
        id: schema.quizzes.id,
        title: schema.quizzes.title,
        description: schema.quizzes.description,
        duration: schema.quizzes.duration,
        createdAt: schema.quizzes.createdAt,
      })
      .from(schema.quizzes)
      .where(eq(schema.quizzes.id, id))
      .limit(1);

    if (quizzesResult.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.QUIZ_NOT_FOUND,
      });
    }

    const quiz = quizzesResult[0];

    const dbQuestions = await this.db
      .select({
        id: schema.questions.id,
        content: schema.questions.content,
        category: schema.questions.category,
        pointValue: schema.questions.pointValue,
      })
      .from(schema.questions)
      .where(eq(schema.questions.quizId, id));

    const questionsList = [];

    if (dbQuestions.length > 0) {
      const questionIds = dbQuestions.map((q) => q.id);

      const dbOptions = await this.db
        .select({
          id: schema.options.id,
          questionId: schema.options.questionId,
          content: schema.options.content,
        })
        .from(schema.options)
        .where(inArray(schema.options.questionId, questionIds));

      const optionsByQuestionId: Record<string, typeof dbOptions> = {};
      for (const option of dbOptions) {
        if (!optionsByQuestionId[option.questionId]) {
          optionsByQuestionId[option.questionId] = [];
        }
        optionsByQuestionId[option.questionId].push(option);
      }

      // Map questions with their options
      for (const q of dbQuestions) {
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
      duration: quiz.duration,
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

    // Fetch all questions for this quiz
    const dbQuestions = await this.db
      .select({
        id: schema.questions.id,
        pointValue: schema.questions.pointValue,
      })
      .from(schema.questions)
      .where(eq(schema.questions.quizId, quizId));

    if (dbQuestions.length === 0) {
      throw new BadRequestException({
        code: QUIZ_ERROR_CODES.QUIZ_HAS_NO_QUESTIONS,
      });
    }

    const quizQuestionIds = new Set(dbQuestions.map((q) => q.id));
    const submittedQuestionIds = new Set(dto.answers.map((a) => a.questionId));

    // Verify uniqueness of submitted answers
    const seenQuestions = new Set<string>();
    for (const ans of dto.answers) {
      if (seenQuestions.has(ans.questionId)) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.DUPLICATE_ANSWERS,
        });
      }
      seenQuestions.add(ans.questionId);
    }

    // Verify all submitted question IDs belong to this quiz
    for (const ans of dto.answers) {
      if (!quizQuestionIds.has(ans.questionId)) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.INVALID_QUESTION,
        });
      }
    }

    // Check if all quiz questions are answered
    const allAnswered = dbQuestions.every((q) =>
      submittedQuestionIds.has(q.id),
    );
    if (!allAnswered || submittedQuestionIds.size !== dbQuestions.length) {
      throw new BadRequestException({
        code: QUIZ_ERROR_CODES.UNANSWERED_QUESTIONS,
      });
    }

    // Fetch all options for these questions
    const questionIds = Array.from(quizQuestionIds);
    const dbOptions = await this.db
      .select({
        id: schema.options.id,
        questionId: schema.options.questionId,
        isCorrect: schema.options.isCorrect,
      })
      .from(schema.options)
      .where(inArray(schema.options.questionId, questionIds));

    const optionsMap = new Map<string, (typeof dbOptions)[0]>();
    for (const opt of dbOptions) {
      optionsMap.set(opt.id, opt);
    }

    // Validate options
    for (const ans of dto.answers) {
      const opt = optionsMap.get(ans.optionId);
      if (!opt) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.INVALID_OPTION,
        });
      }
      if (opt.questionId !== ans.questionId) {
        throw new BadRequestException({
          code: QUIZ_ERROR_CODES.OPTION_QUESTION_MISMATCH,
        });
      }
    }

    // Pre-map questions and correct options for efficient lookup
    const questionMap = new Map<string, (typeof dbQuestions)[0]>();
    for (const q of dbQuestions) {
      questionMap.set(q.id, q);
    }

    const correctOptionsByQuestion = new Map<string, string>();
    for (const opt of dbOptions) {
      if (opt.isCorrect) {
        correctOptionsByQuestion.set(opt.questionId, opt.id);
      }
    }

    // Calculate total score & mark which choices are correct
    let totalScore = 0;
    const processedAnswers = dto.answers.map((ans) => {
      const opt = optionsMap.get(ans.optionId)!;
      const question = questionMap.get(ans.questionId)!;
      const isCorrect = opt.isCorrect;

      if (isCorrect) {
        totalScore += question.pointValue;
      }

      return {
        questionId: ans.questionId,
        optionId: ans.optionId,
        isCorrect,
        correctOptionId: correctOptionsByQuestion.get(ans.questionId) || '',
      };
    });

    // Save attempt inside a transaction
    const result = await this.db.transaction(async (tx) => {
      const [attempt] = await tx
        .insert(schema.quizAttempts)
        .values({
          userId,
          quizId,
          totalScore,
        })
        .returning();

      const answerInserts = processedAnswers.map((ans) => ({
        attemptId: attempt.id,
        questionId: ans.questionId,
        optionId: ans.optionId,
        isCorrect: ans.isCorrect,
      }));

      await tx.insert(schema.quizAttemptAnswers).values(answerInserts);

      return {
        attemptId: attempt.id,
      };
    });

    // Trigger AI insights generation in the background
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
        totalScore: schema.quizAttempts.totalScore,
        completedAt: schema.quizAttempts.completedAt,
      })
      .from(schema.quizAttempts)
      .where(
        and(
          eq(schema.quizAttempts.id, attemptId),
          eq(schema.quizAttempts.quizId, quizId),
          eq(schema.quizAttempts.userId, userId),
        ),
      )
      .limit(1);

    if (attemptResult.length === 0) {
      throw new NotFoundException({
        code: QUIZ_ERROR_CODES.ATTEMPT_NOT_FOUND,
      });
    }

    const attempt = attemptResult[0];

    // Fetch the quiz details (this already fetches questions and options without isCorrect)
    const quizDetail = await this.findOne(quizId);

    // Fetch the stored answers for this attempt
    const dbAnswers = await this.db
      .select({
        questionId: schema.quizAttemptAnswers.questionId,
        optionId: schema.quizAttemptAnswers.optionId,
        isCorrect: schema.quizAttemptAnswers.isCorrect,
      })
      .from(schema.quizAttemptAnswers)
      .where(eq(schema.quizAttemptAnswers.attemptId, attemptId));

    // Fetch correct option IDs for all questions in this quiz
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

    const answers = dbAnswers.map((ans) => ({
      questionId: ans.questionId,
      optionId: ans.optionId,
      isCorrect: ans.isCorrect,
      correctOptionId: correctOptions.find(
        (o) => o.questionId === ans.questionId,
      )?.id,
    }));

    const correctAnswersCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestionsCount = quizDetail.questions.length;

    // Calculate category-wise performance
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

    // Fetch AI insights if they exist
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
        totalScore: attempt.totalScore,
        completedAt: attempt.completedAt,
        answers,
        performanceCategory: this.getPerformanceCategory(
          correctAnswersCount,
          totalQuestionsCount,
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
  ): Promise<QuizAttemptItemDto[]> {
    // First verify if the quiz exists
    const quizzesResult = await this.db
      .select({ id: schema.quizzes.id })
      .from(schema.quizzes)
      .where(eq(schema.quizzes.id, quizId))
      .limit(1);

    if (quizzesResult.length === 0) {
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

    return rows.map((row) => ({
      ...row,
      performanceCategory: this.getPerformanceCategory(
        row.correctAnswersCount,
        row.totalQuestionsCount,
      ),
    }));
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
