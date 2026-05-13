import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as schema from './schema';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function runSeed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set in environment variables');
  }

  console.log('Connecting to database for seeding...');
  const pool = new Pool({
    connectionString,
  });
  const db = drizzle(pool, { schema });

  console.log('Clearing existing quizzes and questions to ensure a fresh, consistent seed...');
  await db.delete(schema.quizzes);

  {
    console.log('No quizzes found. Seeding default quizzes...');
    const insertedQuizzes = await db.insert(schema.quizzes).values([
      {
        title: 'Introduction to TypeScript',
        description:
          'Learn the fundamental concepts of TypeScript, including types, interfaces, generics, and classes.',
        duration: 10,
      },
      {
        title: 'NestJS Architecture & Fundamentals',
        description:
          'Explore the modular structure of NestJS, dependency injection, controllers, services, and middlewares.',
        duration: 15,
      },
      {
        title: 'Mastering TanStack Query in React',
        description:
          'Learn standard caching strategies, queries, mutations, query invalidation, and custom hooks using React Query.',
        duration: 12,
      },
      {
        title: 'Modern Styling with Tailwind CSS v4',
        description:
          'Dive deep into Tailwind CSS v4, dynamic configuration, custom themes, utility-first design, and interactive states.',
        duration: 8,
      },
    ]).returning({ id: schema.quizzes.id, title: schema.quizzes.title });

    console.log('Successfully seeded default quizzes! Now seeding questions...');

    const tsQuiz = insertedQuizzes.find((q) => q.title === 'Introduction to TypeScript');
    const nestQuiz = insertedQuizzes.find((q) => q.title === 'NestJS Architecture & Fundamentals');
    const queryQuiz = insertedQuizzes.find((q) => q.title === 'Mastering TanStack Query in React');
    const cssQuiz = insertedQuizzes.find((q) => q.title === 'Modern Styling with Tailwind CSS v4');

    const sampleQuestions = [];

    if (tsQuiz) {
      sampleQuestions.push(
        {
          quizId: tsQuiz.id,
          content: 'What is the primary benefit of TypeScript over JavaScript?',
          category: 'TypeScript',
          pointValue: 10,
        },
        {
          quizId: tsQuiz.id,
          content: 'Which keyword is used to define a custom type alias in TypeScript?',
          category: 'TypeScript',
          pointValue: 10,
        },
        {
          quizId: tsQuiz.id,
          content: 'What does the "any" type represent in TypeScript?',
          category: 'TypeScript',
          pointValue: 15,
        },
        {
          quizId: tsQuiz.id,
          content: 'How do you specify that a function does not return any value?',
          category: 'TypeScript',
          pointValue: 15,
        },
        {
          quizId: tsQuiz.id,
          content: 'What is a generic in TypeScript?',
          category: 'TypeScript',
          pointValue: 20,
        },
      );
    }

    if (nestQuiz) {
      sampleQuestions.push(
        {
          quizId: nestQuiz.id,
          content: 'What design pattern does NestJS use heavily to construct its architecture?',
          category: 'NestJS',
          pointValue: 10,
        },
        {
          quizId: nestQuiz.id,
          content: 'Which decorator is used to declare a NestJS provider/service?',
          category: 'NestJS',
          pointValue: 10,
        },
        {
          quizId: nestQuiz.id,
          content: 'What is the purpose of Controllers in NestJS?',
          category: 'NestJS',
          pointValue: 15,
        },
        {
          quizId: nestQuiz.id,
          content: 'How can you validate request payloads automatically in NestJS controllers?',
          category: 'NestJS',
          pointValue: 15,
        },
        {
          quizId: nestQuiz.id,
          content: 'What is the role of Module decorators in a NestJS application?',
          category: 'NestJS',
          pointValue: 20,
        },
      );
    }

    if (queryQuiz) {
      sampleQuestions.push(
        {
          quizId: queryQuiz.id,
          content: 'What is the primary hook used to fetch and cache data in React Query?',
          category: 'React Query',
          pointValue: 10,
        },
        {
          quizId: queryQuiz.id,
          content: 'Which property controls how long query data is considered fresh?',
          category: 'React Query',
          pointValue: 10,
        },
        {
          quizId: queryQuiz.id,
          content: 'What does the gcTime option represent in TanStack Query?',
          category: 'React Query',
          pointValue: 15,
        },
        {
          quizId: queryQuiz.id,
          content: 'Which hook is used to perform write/mutation operations on the server?',
          category: 'React Query',
          pointValue: 15,
        },
        {
          quizId: queryQuiz.id,
          content: 'How can you manually trigger a refetch or invalidate a query?',
          category: 'React Query',
          pointValue: 20,
        },
      );
    }

    if (cssQuiz) {
      sampleQuestions.push(
        {
          quizId: cssQuiz.id,
          content: 'What is the default utility-first CSS framework approach of Tailwind?',
          category: 'Tailwind CSS',
          pointValue: 10,
        },
        {
          quizId: cssQuiz.id,
          content: 'Which prefix is used to apply styles conditionally on hover states?',
          category: 'Tailwind CSS',
          pointValue: 10,
        },
        {
          quizId: cssQuiz.id,
          content: 'How does Tailwind CSS v4 differ in styling and setup from previous versions?',
          category: 'Tailwind CSS',
          pointValue: 15,
        },
        {
          quizId: cssQuiz.id,
          content: 'What utility class would you use to set a container to flex display?',
          category: 'Tailwind CSS',
          pointValue: 15,
        },
      );
    }

    if (sampleQuestions.length > 0) {
      await db.insert(schema.questions).values(sampleQuestions);
      console.log(`Successfully seeded ${sampleQuestions.length} sample questions!`);
    }
  }

  await pool.end();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
