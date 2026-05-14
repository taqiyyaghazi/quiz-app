import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import PDFDocument from 'pdfkit';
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

@Injectable()
export class QuizzesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly eventEmitter: EventEmitter2,
  ) { }

  private getPerformanceCategory(
    correctCount: number,
    totalCount: number,
  ): string {
    if (totalCount === 0) return 'Beginner';
    const accuracy = (correctCount / totalCount) * 100;
    if (accuracy >= 80) return 'Advanced';
    if (accuracy >= 50) return 'Intermediate';
    return 'Beginner';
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
      throw new NotFoundException(`Quiz with ID "${id}" not found.`);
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
      throw new NotFoundException(`Quiz with ID "${quizId}" not found.`);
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
        message: 'This quiz does not have any questions.',
        code: 'QUIZ_HAS_NO_QUESTIONS',
      });
    }

    const quizQuestionIds = new Set(dbQuestions.map((q) => q.id));
    const submittedQuestionIds = new Set(dto.answers.map((a) => a.questionId));

    // Verify uniqueness of submitted answers
    const seenQuestions = new Set<string>();
    for (const ans of dto.answers) {
      if (seenQuestions.has(ans.questionId)) {
        throw new BadRequestException({
          message: 'Duplicate answers for the same question are not allowed.',
          code: 'DUPLICATE_ANSWERS',
        });
      }
      seenQuestions.add(ans.questionId);
    }

    // Check if all quiz questions are answered
    const allAnswered = dbQuestions.every((q) =>
      submittedQuestionIds.has(q.id),
    );
    if (!allAnswered || submittedQuestionIds.size !== dbQuestions.length) {
      throw new BadRequestException({
        message: 'All questions in the quiz must be answered.',
        code: 'UNANSWERED_QUESTIONS',
      });
    }

    // Verify all submitted question IDs belong to this quiz
    for (const ans of dto.answers) {
      if (!quizQuestionIds.has(ans.questionId)) {
        throw new BadRequestException({
          message: `Question with ID "${ans.questionId}" does not belong to this quiz.`,
          code: 'INVALID_QUESTION',
        });
      }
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
          message: `Option with ID "${ans.optionId}" not found.`,
          code: 'INVALID_OPTION',
        });
      }
      if (opt.questionId !== ans.questionId) {
        throw new BadRequestException({
          message: `Option with ID "${ans.optionId}" does not belong to question with ID "${ans.questionId}".`,
          code: 'OPTION_QUESTION_MISMATCH',
        });
      }
    }

    // Calculate total score & mark which choices are correct
    let totalScore = 0;
    const processedAnswers = dto.answers.map((ans) => {
      const opt = optionsMap.get(ans.optionId)!;
      const question = dbQuestions.find((q) => q.id === ans.questionId)!;
      const isCorrect = opt.isCorrect;

      if (isCorrect) {
        totalScore += question.pointValue;
      }

      const correctOption = dbOptions.find(
        (o) => o.questionId === ans.questionId && o.isCorrect,
      );
      const correctOptionId = correctOption ? correctOption.id : '';

      return {
        questionId: ans.questionId,
        optionId: ans.optionId,
        isCorrect,
        correctOptionId,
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
      throw new NotFoundException(`Quiz attempt not found.`);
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
    const questionIds = quizDetail.questions.map((q) => q.id);
    const correctOptions = questionIds.length > 0
      ? await this.db
        .select({
          id: schema.options.id,
          questionId: schema.options.questionId,
        })
        .from(schema.options)
        .where(and(inArray(schema.options.questionId, questionIds), eq(schema.options.isCorrect, true)))
      : [];

    const answers = dbAnswers.map((ans) => ({
      questionId: ans.questionId,
      optionId: ans.optionId,
      isCorrect: ans.isCorrect,
      correctOptionId: correctOptions.find(o => o.questionId === ans.questionId)?.id,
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
      throw new NotFoundException(`Quiz with ID "${quizId}" not found.`);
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
    const data = await this.getAttemptDetails(quizId, attemptId, userId);
    const { result, quizDetail } = data;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    return new Promise((resolve, reject) => {
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // --- PDF CONTENT ---

      // ── Header: badge + quiz title + subtitle (mirrors QuizResultHeader)
      const badgeW = 130;
      const badgeX = (595 - badgeW) / 2;
      doc.roundedRect(badgeX, doc.y, badgeW, 16, 8).fill('#eef2ff');
      doc.fillColor('#4338ca').fontSize(7.5).font('Helvetica-Bold')
        .text('Quiz Result Analysis', badgeX, doc.y + 4, { width: badgeW, align: 'center' });
      doc.y = doc.y + 24;

      doc.fillColor('#0f172a').fontSize(22).font('Helvetica-Bold')
        .text(quizDetail.title, 50, doc.y, { align: 'center', width: 495 });
      doc.moveDown(0.4);
      doc.fillColor('#64748b').fontSize(10).font('Helvetica')
        .text('Review your performance and detailed answers below.', { align: 'center' });
      doc.moveDown(0.3);
      doc.fillColor('#94a3b8').fontSize(9).font('Helvetica')
        .text(`Attempted on ${new Date(result.completedAt).toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // ── Stat Cards (3-up: Total Score / Correct Answers / Accuracy)
      const scoreY = doc.y;
      const correctCount = result.answers.filter((a) => a.isCorrect).length;
      const totalQuestions = quizDetail.questions.length;
      const accuracy = Math.round((correctCount / totalQuestions) * 100);
      const totalPointsPossible = quizDetail.questions.reduce((acc, q) => acc + q.pointValue, 0);
      const categoryColor = accuracy >= 80 ? '#10b981' : accuracy >= 50 ? '#f59e0b' : '#ef4444';

      // Card 1 – Total Score (indigo icon: trophy cup drawn with primitives)
      doc.roundedRect(50, scoreY, 155, 76, 10).fillAndStroke('#ffffff', '#e2e8f0');
      doc.roundedRect(62, scoreY + 13, 22, 22, 6).fill('#eef2ff');
      {
        // Trophy: cup body
        const ix = 73; const iy = scoreY + 24;
        doc.save();
        doc.roundedRect(ix - 5, iy - 6, 10, 8, 2).fill('#6366f1');
        // Cup stem
        doc.rect(ix - 1.5, iy + 2, 3, 3).fill('#6366f1');
        // Cup base
        doc.roundedRect(ix - 4.5, iy + 5, 9, 2, 1).fill('#6366f1');
        doc.restore();
      }
      doc.fillColor('#94a3b8').fontSize(7).font('Helvetica-Bold').text('TOTAL SCORE', 91, scoreY + 14);
      doc.fillColor('#0f172a').fontSize(20).font('Helvetica-Bold').text(`${result.totalScore}`, 91, scoreY + 26);
      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica').text(`/ ${totalPointsPossible} pts`, 91, scoreY + 50);

      // Card 2 – Correct Answers (emerald icon: checkmark drawn with lines)
      doc.roundedRect(220, scoreY, 155, 76, 10).fillAndStroke('#ffffff', '#e2e8f0');
      doc.roundedRect(232, scoreY + 13, 22, 22, 6).fill('#ecfdf5');
      {
        const ix = 243; const iy = scoreY + 24;
        doc.save();
        doc.moveTo(ix - 4, iy).lineTo(ix - 1, iy + 3.5).lineTo(ix + 5, iy - 4)
          .lineWidth(2.2).strokeColor('#10b981').lineJoin('round').stroke();
        doc.restore();
      }
      doc.fillColor('#94a3b8').fontSize(7).font('Helvetica-Bold').text('CORRECT ANSWERS', 261, scoreY + 14);
      doc.fillColor('#0f172a').fontSize(20).font('Helvetica-Bold').text(`${correctCount}`, 261, scoreY + 26);
      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica').text(`/ ${totalQuestions} questions`, 261, scoreY + 50);

      // Card 3 – Accuracy (amber icon: percent symbol drawn with circles + line)
      doc.roundedRect(390, scoreY, 155, 76, 10).fillAndStroke('#ffffff', '#e2e8f0');
      doc.roundedRect(402, scoreY + 13, 22, 22, 6).fill('#fffbeb');
      {
        const ix = 413; const iy = scoreY + 24;
        doc.save();
        // Top-left dot
        doc.circle(ix - 3.5, iy - 3.5, 2.2).fill('#f59e0b');
        // Bottom-right dot
        doc.circle(ix + 3.5, iy + 3.5, 2.2).fill('#f59e0b');
        // Diagonal slash
        doc.moveTo(ix + 4, iy - 5).lineTo(ix - 4, iy + 5)
          .lineWidth(1.5).strokeColor('#f59e0b').stroke();
        doc.restore();
      }
      doc.fillColor('#94a3b8').fontSize(7).font('Helvetica-Bold').text('ACCURACY', 431, scoreY + 14);
      doc.fillColor('#0f172a').fontSize(20).font('Helvetica-Bold').text(`${accuracy}%`, 431, scoreY + 26);
      doc.fillColor(categoryColor).fontSize(8).font('Helvetica-Bold').text(result.performanceCategory.toUpperCase(), 431, scoreY + 50);

      doc.y = scoreY + 96;

      // Category Performance Chart
      if (result.categoryPerformance && result.categoryPerformance.length > 0) {
        if (doc.y > doc.page.height - 220) doc.addPage();
        doc.moveDown(1);

        // Section header
        doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('Performance by Category', 50, doc.y);

        // Legend
        const legendBaseY = doc.y;
        doc.roundedRect(340, legendBaseY + 1, 10, 10, 3).fill('#6366f1');
        doc.fillColor('#64748b').fontSize(8).font('Helvetica').text('Your Score', 354, legendBaseY + 2);
        doc.roundedRect(410, legendBaseY + 1, 10, 10, 3).fill('#e2e8f0');
        doc.fillColor('#64748b').fontSize(8).font('Helvetica').text('Max Possible', 424, legendBaseY + 2);

        doc.moveDown(1.4);

        // --- Grouped Bar Chart ---
        const cats = result.categoryPerformance;
        const chartL = 70;
        const chartR = 545;
        const chartW = chartR - chartL;
        const chartTop = doc.y;
        const chartH = 170;
        const chartBot = chartTop + chartH;
        const maxVal = Math.max(...cats.map((c) => c.totalPossibleScore), 1);
        const ySteps = 5;
        const stepVal = Math.ceil(maxVal / ySteps);
        const adjMax = stepVal * ySteps;

        // Gridlines + Y-axis labels
        for (let i = 0; i <= ySteps; i++) {
          const v = i * stepVal;
          const lineY = chartBot - (v / adjMax) * chartH;
          doc.moveTo(chartL, lineY).lineTo(chartR, lineY).strokeColor('#f1f5f9').lineWidth(0.8).stroke();
          doc.fillColor('#94a3b8').fontSize(7).font('Helvetica').text(`${v}`, 42, lineY - 4, { width: 24, align: 'right' });
        }

        // Bars
        const grpW = chartW / cats.length;
        const grpPad = grpW * 0.18;
        const grpUsable = grpW - grpPad * 2;
        const singleBW = grpUsable / 2 - 2;

        cats.forEach((cat, i) => {
          const gx = chartL + i * grpW + grpPad;
          // Max bar (slate)
          const maxBH = (cat.totalPossibleScore / adjMax) * chartH;
          if (maxBH > 0) doc.roundedRect(gx + singleBW + 3, chartBot - maxBH, singleBW, maxBH, 2).fill('#e2e8f0');
          // Score bar (indigo)
          const sBH = (cat.score / adjMax) * chartH;
          if (sBH > 0) doc.roundedRect(gx, chartBot - sBH, singleBW, sBH, 2).fill('#6366f1');
          // X label
          const lblX = chartL + i * grpW + grpW / 2;
          doc.fillColor('#64748b').fontSize(6.5).font('Helvetica')
            .text(cat.categoryName, lblX - (grpW / 2) + 2, chartBot + 6, { width: grpW - 4, align: 'center', lineBreak: false });
        });

        // X-axis line
        doc.moveTo(chartL, chartBot).lineTo(chartR, chartBot).strokeColor('#e2e8f0').lineWidth(1).stroke();
        doc.y = chartBot + 28;
        doc.moveDown(0.5);
      }

      // --- AI Insights (type-colored cards, mirrors QuizResultInsights)
      if (result.aiInsights && result.aiInsights.length > 0) {
        if (doc.y > doc.page.height - 120) doc.addPage();
        doc.moveDown(1);
        doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('AI Personalized Insights', 50, doc.y);
        doc.moveDown(0.8);

        const insightPalette: Record<string, { bg: string; border: string; titleC: string; textC: string; accentC: string }> = {
          strongest:   { bg: '#fffbeb', border: '#fde68a', titleC: '#92400e', textC: '#78350f', accentC: '#f59e0b' },
          solid:       { bg: '#ecfdf5', border: '#a7f3d0', titleC: '#065f46', textC: '#064e3b', accentC: '#10b981' },
          focus:       { bg: '#fff1f2', border: '#fecdd3', titleC: '#9f1239', textC: '#881337', accentC: '#f43f5e' },
          performance: { bg: '#eff6ff', border: '#bfdbfe', titleC: '#1e40af', textC: '#1e3a8a', accentC: '#3b82f6' },
        };
        const defaultP = { bg: '#f8fafc', border: '#e2e8f0', titleC: '#1e293b', textC: '#334155', accentC: '#6366f1' };

        result.aiInsights.forEach((insight) => {
          const pal = insightPalette[insight.type ?? ''] ?? defaultP;
          doc.font('Helvetica-Bold').fontSize(10);
          const th = doc.heightOfString(insight.title, { width: 440 });
          doc.font('Helvetica').fontSize(9);
          const ch = doc.heightOfString(insight.content, { width: 440 });
          const cardH = th + ch + 32;
          if (doc.y + cardH > doc.page.height - 50) doc.addPage();
          const iy = doc.y;
          doc.roundedRect(50, iy, 500, cardH, 8).fillAndStroke(pal.bg, pal.border);
          // Left accent bar
          doc.rect(50, iy + 8, 4, cardH - 16).fill(pal.accentC);
          doc.fillColor(pal.titleC).font('Helvetica-Bold').fontSize(10).text(insight.title, 68, iy + 12, { width: 440 });
          doc.fillColor(pal.textC).font('Helvetica').fontSize(9).text(insight.content, 68, iy + 12 + th + 4, { width: 440 });
          doc.y = iy + cardH + 8;
        });
      }

      // --- Detailed Review (mirrors QuizResultReview + QuizResultReviewItem)
      if (doc.y > doc.page.height - 150) doc.addPage();
      doc.moveDown(1);

      // Section header bar
      const revHdrY = doc.y;
      doc.roundedRect(50, revHdrY, 500, 34, 8).fill('#f8fafc');
      doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('Detailed Review', 68, revHdrY + 10);
      doc.y = revHdrY + 46;

      quizDetail.questions.forEach((q, index) => {
        const userAnswer = result.answers.find((a) => a.questionId === q.id);
        const isCorrect = !!userAnswer?.isCorrect;
        const earnedPts = isCorrect ? q.pointValue : 0;

        // Estimate card height for page-break decision
        doc.font('Helvetica-Bold').fontSize(10);
        const qTextH = doc.heightOfString(q.content, { width: 380 });
        const estimatedH = qTextH + q.options.length * 24 + 70;
        if (doc.y + estimatedH > doc.page.height - 50) doc.addPage();

        const cardY = doc.y;

        // Question number badge (colored rounded square)
        const qBadgeBg = isCorrect ? '#dcfce7' : '#fee2e2';
        const qBadgeC  = isCorrect ? '#15803d' : '#b91c1c';
        doc.roundedRect(50, cardY, 22, 22, 4).fill(qBadgeBg);
        doc.fillColor(qBadgeC).fontSize(9).font('Helvetica-Bold')
          .text(`${index + 1}`, 50, cardY + 6, { width: 22, align: 'center' });

        // Question text
        doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
          .text(q.content, 80, cardY + 5, { width: 380 });

        // Status pill badge + points
        const pillY = cardY + 6 + qTextH + 4;
        const pillText = isCorrect ? 'CORRECT' : 'INCORRECT';
        const pillBg = isCorrect ? '#f0fdf4' : '#fef2f2';
        const pillBorder = isCorrect ? '#bbf7d0' : '#fecaca';
        const pillC = isCorrect ? '#15803d' : '#b91c1c';
        const pillW = isCorrect ? 50 : 62;
        doc.roundedRect(80, pillY, pillW, 14, 7).fill(pillBg);
        doc.roundedRect(80, pillY, pillW, 14, 7).stroke(pillBorder);
        doc.fillColor(pillC).fontSize(6.5).font('Helvetica-Bold').text(pillText, 80, pillY + 4, { width: pillW, align: 'center' });
        doc.fillColor('#94a3b8').fontSize(7).font('Helvetica-Bold')
          .text(`${earnedPts} / ${q.pointValue} pts`, 460, pillY + 3, { width: 90, align: 'right' });

        // Options
        let optY = pillY + 22;
        q.options.forEach((opt) => {
          const isSel = userAnswer?.optionId === opt.id;
          const isActualCorrect = userAnswer?.correctOptionId === opt.id;

          let rowBg = '#f8fafc'; let rowBorder = '#f1f5f9'; let textC = '#475569';
          let labelText = ''; let labelBg = ''; let labelC = '';

          // Only reveal correct answer styling when the question was answered correctly
          if (isActualCorrect && isCorrect) {
            rowBg = '#f0fdf4'; rowBorder = '#bbf7d0'; textC = '#166534';
            labelText = 'CORRECT ANSWER'; labelBg = '#dcfce7'; labelC = '#15803d';
          } else if (isSel && !isCorrect) {
            rowBg = '#fff1f2'; rowBorder = '#fecaca'; textC = '#991b1b';
            labelText = 'YOUR CHOICE'; labelBg = '#fee2e2'; labelC = '#b91c1c';
          }

          doc.roundedRect(80, optY, 470, 18, 4).fill(rowBg);
          doc.roundedRect(80, optY, 470, 18, 4).stroke(rowBorder);

          const cx = 93; const cy = optY + 9;
          if (isActualCorrect && isCorrect) {
            doc.circle(cx, cy, 5).fill('#22c55e');
            doc.save();
            doc.moveTo(cx - 2.5, cy).lineTo(cx - 0.5, cy + 2).lineTo(cx + 3, cy - 2.5)
              .lineWidth(1.2).strokeColor('#ffffff').stroke();
            doc.restore();
          } else if (isSel && !isCorrect) {
            doc.circle(cx, cy, 5).fill('#ef4444');
            doc.save();
            doc.moveTo(cx - 2.5, cy - 2.5).lineTo(cx + 2.5, cy + 2.5).lineWidth(1.2).strokeColor('#ffffff').stroke();
            doc.moveTo(cx + 2.5, cy - 2.5).lineTo(cx - 2.5, cy + 2.5).lineWidth(1.2).strokeColor('#ffffff').stroke();
            doc.restore();
          } else {
            doc.circle(cx, cy, 5).lineWidth(1).stroke('#cbd5e1');
          }

          const isBold = isActualCorrect || (isSel && !isCorrect);
          doc.fillColor(textC).fontSize(8).font(isBold ? 'Helvetica-Bold' : 'Helvetica')
            .text(opt.content, 104, optY + 5, { width: 310, lineBreak: false });

          if (labelText) {
            const lW = labelText === 'CORRECT ANSWER' ? 72 : 56;
            doc.roundedRect(418, optY + 3, lW, 12, 4).fill(labelBg);
            doc.fillColor(labelC).fontSize(5.5).font('Helvetica-Bold').text(labelText, 418, optY + 6, { width: lW, align: 'center' });
          }

          optY += 22;
        });

        doc.y = optY + 10;
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#f1f5f9').lineWidth(0.5).stroke();
        doc.y += 12;
      });

      doc.end();
    });
  }
}
