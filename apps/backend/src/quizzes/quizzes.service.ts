import { Inject, Injectable } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql, eq } from 'drizzle-orm';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { QuizDto } from './dto/quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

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
      .leftJoin(schema.questions, eq(schema.quizzes.id, schema.questions.quizId))
      .groupBy(schema.quizzes.id);
  }
}

