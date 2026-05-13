import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql, eq, inArray, and } from 'drizzle-orm';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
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
  ) {}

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

    // Fetch related questions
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

      // Fetch related options
      const dbOptions = await this.db
        .select({
          id: schema.options.id,
          questionId: schema.options.questionId,
          content: schema.options.content,
        })
        .from(schema.options)
        .where(inArray(schema.options.questionId, questionIds));

      // Group options by questionId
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

      // Header
      doc
        .fillColor('#4f46e5')
        .fontSize(24)
        .font('Helvetica-Bold')
        .text('Quiz Performance Report', { align: 'center' });

      doc.moveDown(0.5);
      doc
        .fillColor('#64748b')
        .fontSize(10)
        .font('Helvetica')
        .text(`Attempted on ${new Date(result.completedAt).toLocaleString()}`, {
          align: 'center',
        });

      doc.moveDown(2);

      // Quiz Info Box
      const boxY = doc.y;
      doc
        .roundedRect(50, boxY, 500, 80, 10)
        .fillAndStroke('#f8fafc', '#e2e8f0');

      doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold');
      doc.text(quizDetail.title, 70, boxY + 20);

      doc.fillColor('#64748b').fontSize(10).font('Helvetica');
      doc.text(quizDetail.description, 70, boxY + 40, { width: 460 });

      doc.moveDown(5);

      // Overall Score Section
      const scoreY = doc.y;
      const correctCount = result.answers.filter((a) => a.isCorrect).length;
      const totalQuestions = quizDetail.questions.length;
      const accuracy = Math.round((correctCount / totalQuestions) * 100);

      // Score Card
      doc
        .roundedRect(50, scoreY, 150, 80, 10)
        .fillAndStroke('#ffffff', '#e2e8f0');
      doc.fillColor('#64748b').fontSize(8).font('Helvetica-Bold').text('TOTAL SCORE', 70, scoreY + 15);
      doc.fillColor('#1e293b').fontSize(24).font('Helvetica-Bold').text(`${result.totalScore}`, 70, scoreY + 30);
      
      // Accuracy Card
      doc
        .roundedRect(225, scoreY, 150, 80, 10)
        .fillAndStroke('#ffffff', '#e2e8f0');
      doc.fillColor('#64748b').fontSize(8).font('Helvetica-Bold').text('ACCURACY', 245, scoreY + 15);
      doc.fillColor('#1e293b').fontSize(24).font('Helvetica-Bold').text(`${accuracy}%`, 245, scoreY + 30);

      // Category Card
      const categoryColor = accuracy >= 80 ? '#10b981' : accuracy >= 50 ? '#f59e0b' : '#ef4444';
      doc
        .roundedRect(400, scoreY, 150, 80, 10)
        .fillAndStroke('#ffffff', '#e2e8f0');
      doc.fillColor('#64748b').fontSize(8).font('Helvetica-Bold').text('CATEGORY', 420, scoreY + 15);
      doc.fillColor(categoryColor).fontSize(16).font('Helvetica-Bold').text(result.performanceCategory.toUpperCase(), 420, scoreY + 35);

      doc.y = scoreY + 100;

      // Category Performance Chart
      if (result.categoryPerformance && result.categoryPerformance.length > 0) {
        // Page break check for header
        if (doc.y > doc.page.height - 100) doc.addPage();

        doc.fillColor('#1e293b').fontSize(12).font('Helvetica-Bold').text('Performance by Category', 50, doc.y);
        doc.moveDown(1);

        result.categoryPerformance.forEach((cat) => {
          // Page break check for each row
          if (doc.y > doc.page.height - 60) {
            doc.addPage();
          }

          const itemY = doc.y;
          
          // Category Name
          doc.fillColor('#475569').fontSize(9).font('Helvetica').text(cat.categoryName, 50, itemY + 5, { width: 120 });
          
          // Background Bar
          doc.roundedRect(180, itemY, 300, 12, 6).fill('#f1f5f9');
          
          // Progress Bar
          const barWidth = (cat.percentage / 100) * 300;
          const barColor = cat.percentage >= 80 ? '#10b981' : cat.percentage >= 50 ? '#f59e0b' : '#ef4444';
          if (barWidth > 0) {
            doc.roundedRect(180, itemY, barWidth, 12, 6).fill(barColor);
          }
          
          // Percentage Text
          doc.fillColor('#64748b').fontSize(8).font('Helvetica-Bold').text(`${cat.percentage}%`, 490, itemY + 3);

          doc.y = itemY + 30;
        });

        doc.moveDown(1);
      }

      // AI Insights
      if (result.aiInsights && result.aiInsights.length > 0) {
        // Page break check for header
        if (doc.y > doc.page.height - 100) doc.addPage();

        doc.fillColor('#1e293b').fontSize(12).font('Helvetica-Bold').text('AI Personalized Insights', 50, doc.y);
        doc.moveDown(1);

        result.aiInsights.forEach((insight) => {
          // Pre-calculate heights for card sizing
          doc.font('Helvetica-Bold').fontSize(10);
          const titleHeight = doc.heightOfString(insight.title, { width: 460 });
          
          doc.font('Helvetica').fontSize(9);
          const contentHeight = doc.heightOfString(insight.content, { width: 460 });
          
          const cardPadding = 25;
          const cardHeight = titleHeight + contentHeight + cardPadding;

          // Page break check for card
          if (doc.y + cardHeight > doc.page.height - 50) {
            doc.addPage();
          }

          const insightY = doc.y;
          doc.roundedRect(50, insightY, 500, cardHeight, 8).fillAndStroke('#f0f9ff', '#bae6fd');
          
          doc.fillColor('#0369a1').font('Helvetica-Bold').fontSize(10).text(insight.title, 70, insightY + 10);
          doc.fillColor('#0c4a6e').font('Helvetica').fontSize(9).text(insight.content, 70, insightY + 10 + titleHeight + 5, { width: 460 });
          
          doc.y = insightY + cardHeight + 10;
        });
      }

      // Answer Review
      if (doc.y > doc.page.height - 150) doc.addPage();
      doc.moveDown(2);
      doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('Answer Key Review', 50, doc.y);
      doc.moveDown(1);

      quizDetail.questions.forEach((q, index) => {
        const userAnswer = result.answers.find(a => a.questionId === q.id);
        const isCorrect = !!userAnswer?.isCorrect;
        const points = isCorrect ? q.pointValue : 0;
        
        // Page break check
        const estimatedHeight = 100 + (q.options.length * 15);
        if (doc.y + estimatedHeight > doc.page.height - 50) {
          doc.addPage();
        }

        const questionY = doc.y;
        
        // Status Badge
        const badgeText = isCorrect ? 'CORRECT' : 'INCORRECT';
        const badgeColor = isCorrect ? '#059669' : '#dc2626';
        const badgeBg = isCorrect ? '#ecfdf5' : '#fef2f2';
        
        doc.roundedRect(50, questionY, 65, 16, 4).fill(badgeBg);
        doc.fillColor(badgeColor).fontSize(7).font('Helvetica-Bold').text(badgeText, 50, questionY + 5, { width: 65, align: 'center' });
        
        // Points Display
        doc.fillColor('#64748b').fontSize(9).font('Helvetica-Bold').text(`${isCorrect ? '+' : ''}${points}/${q.pointValue} pts`, 450, questionY + 4, { align: 'right', width: 100 });

        // Question Content
        doc.fillColor('#1e293b').fontSize(11).font('Helvetica-Bold').text(`${index + 1}. ${q.content}`, 50, questionY + 25, { width: 500 });
        doc.moveDown(0.8);

        q.options.forEach(opt => {
          const isSelected = userAnswer?.optionId === opt.id;
          const optionY = doc.y;
          
          let color = '#475569';
          let font = 'Helvetica';
          
          if (isSelected) {
            font = 'Helvetica-Bold';
            color = isCorrect ? '#10b981' : '#ef4444';
            
            // Draw Circle Check
            doc.save();
            doc.circle(75, optionY + 5, 5).fill(color);
            // Draw white checkmark
            doc.moveTo(73, optionY + 5).lineTo(74.5, optionY + 6.5).lineTo(77.5, optionY + 3.5).lineWidth(1).stroke('#ffffff');
            doc.restore();
          } else {
            // Draw Empty Circle
            doc.circle(75, optionY + 5, 5).lineWidth(1).stroke('#cbd5e1');
          }

          doc.fillColor(color).fontSize(9).font(font).text(opt.content, 90, optionY, { width: 440 });
          doc.moveDown(0.4);
        });

        doc.moveDown(1.5);
      });

      doc.end();
    });
  }
}
