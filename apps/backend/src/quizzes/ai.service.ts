import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { QuizzesService } from './quizzes.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly genAI: GoogleGenerativeAI;

  constructor(
    private readonly configService: ConfigService,
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly quizzesService: QuizzesService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.genAI = new GoogleGenerativeAI(apiKey || '');
  }

  @OnEvent('quiz.submitted', { async: true })
  async handleQuizSubmitted(payload: { attemptId: string; userId: string; quizId: string }) {
    this.logger.log(`Generating AI insights for attempt ${payload.attemptId}...`);

    try {
      // 1. Fetch attempt details to get category performance
      const details = await this.quizzesService.getAttemptDetails(
        payload.quizId,
        payload.attemptId,
        payload.userId,
      );

      const { quizDetail, result } = details;
      const { categoryPerformance, totalScore, performanceCategory } = result;

      // 2. Prepare prompt
      const prompt = `
        You are a helpful quiz mentor. Based on the following quiz result, provide 4 distinct insight points for the user.
        
        Quiz Title: ${quizDetail.title}
        Overall Score: ${totalScore}
        Performance Tier: ${performanceCategory}
        
        Category Breakdown:
        ${categoryPerformance?.map((cp) => `- ${cp.categoryName}: ${cp.score}/${cp.totalPossibleScore} (${cp.percentage}%)`).join('\n')}
        
        Requirements for the insights:
        1. Point 1 (strongest): Identify the user's best category and give encouragement.
        2. Point 2 (solid): Identify another good area or a specific strength.
        3. Point 3 (focus): Identify areas where the user needs to improve (scored lowest).
        4. Point 4 (tier): Comment on their overall performance tier and what's next.
        
        Return the result strictly as a JSON array of objects with the following structure:
        [
          {
            "type": "strongest" | "solid" | "focus" | "performance",
            "title": "Short catchy title",
            "content": "A detailed but concise 1-2 sentence explanation or advice.",
            "icon": "Trophy" | "Lightbulb" | "Target" | "TrendingUp"
          }
        ]
        
        Available icons: Trophy, Lightbulb, Target, TrendingUp, Zap, Award, Star.
        Only output the valid JSON array.
      `;

      // 3. Call Gemini
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      
      // Clean up potential markdown formatting in AI response
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const insights = JSON.parse(jsonStr);

      // 4. Save to database
      const insightInserts = insights.map((insight: any) => ({
        attemptId: payload.attemptId,
        type: insight.type,
        title: insight.title,
        content: insight.content,
        icon: insight.icon,
      }));

      await this.db.insert(schema.aiInsights).values(insightInserts);

      this.logger.log(`Successfully generated ${insights.length} insights for attempt ${payload.attemptId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to generate AI insights: ${errorMessage}`, errorStack);
    }
  }
}
