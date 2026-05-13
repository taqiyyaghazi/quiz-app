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

  console.log('Checking existing quizzes...');
  const existingQuizzes = await db
    .select({ id: schema.quizzes.id })
    .from(schema.quizzes)
    .limit(1);

  if (existingQuizzes.length === 0) {
    console.log('No quizzes found. Seeding default quizzes...');
    await db.insert(schema.quizzes).values([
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
    ]);
    console.log('Successfully seeded default quizzes!');
  } else {
    console.log('Quizzes already exist in the database. Seeding skipped.');
  }

  await pool.end();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
