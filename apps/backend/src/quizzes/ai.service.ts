import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../common/database/database.module';
import * as schema from '../common/database/schema';
import { QuizzesService } from './quizzes.service';
import { configConstants } from '../common/config/constants';
import {
  INSIGHT_ICONS,
  INSIGHT_TYPES,
  PERFORMANCE_TIERS,
} from './quizzes.constants';

interface AiInsightResponse {
  type: string;
  title: string;
  content: string;
  icon: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly genAI: GoogleGenerativeAI;

  constructor(
    private readonly configService: ConfigService,
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly quizzesService: QuizzesService,
  ) {
    const apiKey = this.configService.get<string>(
      configConstants.geminiApiKey.key,
    );
    this.genAI = new GoogleGenerativeAI(apiKey || '');
  }

  @OnEvent('quiz.submitted', { async: true })
  async handleQuizSubmitted(payload: {
    attemptId: string;
    userId: string;
    quizId: string;
  }) {
    this.logger.log(
      `Generating AI insights for attempt ${payload.attemptId}...`,
    );

    try {
      const attemptDetails = await this.quizzesService.getAttemptDetails(
        payload.quizId,
        payload.attemptId,
        payload.userId,
      );

      const { quizDetail, result } = attemptDetails;
      const { categoryPerformance, totalScore, performanceCategory } = result;

      const prompt = `
        You are a helpful quiz mentor. Based on the following quiz result, provide 4 distinct insight points for the user.
        
        Quiz Title: ${quizDetail.title}
        Overall Score: ${totalScore}
        Performance Tier: ${performanceCategory}
        
        Category Breakdown:
        ${categoryPerformance?.map((category) => `- ${category.categoryName}: ${category.score}/${category.totalPossibleScore} (${category.percentage}%)`).join('\n')}
        
        Requirements for the insights:
        1. Point 1 (${INSIGHT_TYPES.STRONGEST}): Identify the user's best category and give encouragement.
        2. Point 2 (${INSIGHT_TYPES.SOLID}): Identify another good area or a specific strength.
        3. Point 3 (${INSIGHT_TYPES.FOCUS}): Identify areas where the user needs to improve (scored lowest).
        4. Point 4 (${INSIGHT_TYPES.PERFORMANCE}): Comment on their overall performance tier and what's next.
        
        Return the result strictly as a JSON array of objects with the following structure:
        [
          {
            "type": "${INSIGHT_TYPES.STRONGEST}" | "${INSIGHT_TYPES.SOLID}" | "${INSIGHT_TYPES.FOCUS}" | "${INSIGHT_TYPES.PERFORMANCE}",
            "title": "Short catchy title",
            "content": "A detailed but concise 1-2 sentence explanation or advice.",
            "icon": "${INSIGHT_ICONS.TROPHY}" | "${INSIGHT_ICONS.LIGHTBULB}" | "${INSIGHT_ICONS.TARGET}" | "${INSIGHT_ICONS.TRENDING_UP}"
          }
        ]
        
        Available icons: ${Object.values(INSIGHT_ICONS).join(', ')}.
        Only output the valid JSON array.
      `;

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.5-flash-lite',
      });
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const insightsJson = text.replace(/```json|```/g, '').trim();
      const insights = JSON.parse(insightsJson);

      const insightInserts = (insights as AiInsightResponse[]).map(
        (insight) => ({
          attemptId: payload.attemptId,
          type: insight.type,
          title: insight.title,
          content: insight.content,
          icon: insight.icon,
        }),
      );

      await this.db.insert(schema.aiInsights).values(insightInserts);

      this.logger.log(
        `Successfully generated ${insights.length} insights for attempt ${payload.attemptId}`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(
        `Failed to generate AI insights: ${errorMessage}. Falling back to rule-based insights.`,
        errorStack,
      );

      try {
        await this.generateRuleBasedInsights(
          payload.attemptId,
          payload.quizId,
          payload.userId,
        );
      } catch (fallbackError) {
        const fallbackMsg =
          fallbackError instanceof Error
            ? fallbackError.message
            : String(fallbackError);
        this.logger.error(
          `Failed to generate fallback insights: ${fallbackMsg}`,
        );
      }
    }
  }

  private async generateRuleBasedInsights(
    attemptId: string,
    quizId: string,
    userId: string,
  ) {
    const attemptDetails = await this.quizzesService.getAttemptDetails(
      quizId,
      attemptId,
      userId,
    );
    const { result } = attemptDetails;
    const { categoryPerformance, performanceCategory } = result;

    if (!categoryPerformance || categoryPerformance.length === 0) return;

    const sortedCategories = [...categoryPerformance].sort(
      (a, b) => b.percentage - a.percentage,
    );
    const strongestCategory = sortedCategories[0];
    const weakestCategory = sortedCategories[sortedCategories.length - 1];

    const insights: {
      attemptId: string;
      type: (typeof INSIGHT_TYPES)[keyof typeof INSIGHT_TYPES];
      title: string;
      content: string;
      icon: string;
    }[] = [
      {
        attemptId,
        type: INSIGHT_TYPES.STRONGEST,
        title: `Mastery in ${strongestCategory.categoryName}`,
        content: `You demonstrated exceptional skill in ${strongestCategory.categoryName} with ${strongestCategory.percentage}% accuracy. This is clearly your strongest suit!`,
        icon: INSIGHT_ICONS.TROPHY,
      },
      {
        attemptId,
        type: INSIGHT_TYPES.FOCUS,
        title: `Improvement: ${weakestCategory.categoryName}`,
        content: `Your performance in ${weakestCategory.categoryName} (${weakestCategory.percentage}%) shows room for growth. Try reviewing the fundamental concepts in this area.`,
        icon: INSIGHT_ICONS.TARGET,
      },
    ];

    if (performanceCategory === PERFORMANCE_TIERS.ADVANCED) {
      insights.push({
        attemptId,
        type: INSIGHT_TYPES.PERFORMANCE,
        title: 'Elite Performance',
        content:
          'Your overall score is outstanding. You have a deep understanding of the subject matter. Keep maintaining this high standard!',
        icon: INSIGHT_ICONS.STAR,
      });
    } else if (performanceCategory === PERFORMANCE_TIERS.INTERMEDIATE) {
      insights.push({
        attemptId,
        type: INSIGHT_TYPES.PERFORMANCE,
        title: 'Steady Progress',
        content:
          'You have a good grasp of the basics. Focus on the areas marked for improvement to reach the Advanced tier.',
        icon: INSIGHT_ICONS.TRENDING_UP,
      });
    } else {
      insights.push({
        attemptId,
        type: INSIGHT_TYPES.PERFORMANCE,
        title: 'Building Foundations',
        content:
          'You are at the beginning of your journey. Consistent practice and reviewing your mistakes will help you level up quickly.',
        icon: INSIGHT_ICONS.LIGHTBULB,
      });
    }

    if (sortedCategories.length > 2 && sortedCategories[1].percentage >= 50) {
      insights.push({
        attemptId,
        type: INSIGHT_TYPES.SOLID,
        title: `Solid: ${sortedCategories[1].categoryName}`,
        content: `You also performed well in ${sortedCategories[1].categoryName}. Maintaining this consistency across multiple topics is key.`,
        icon: INSIGHT_ICONS.AWARD,
      });
    }

    await this.db.insert(schema.aiInsights).values(insights);
    this.logger.log(`Rule-based insights generated for attempt ${attemptId}`);
  }
}
