import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as schema from './schema';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const questionOptionsMap: Record<
  string,
  { content: string; isCorrect: boolean }[]
> = {
  // TypeScript Quiz
  'What is the primary benefit of TypeScript over JavaScript?': [
    { content: 'It makes code run faster in the browser.', isCorrect: false },
    {
      content:
        'It adds optional static typing for earlier error detection and better IDE support.',
      isCorrect: true,
    },
    {
      content: 'It allows running Java code directly in web browsers.',
      isCorrect: false,
    },
    { content: 'It removes the need to write CSS or HTML.', isCorrect: false },
  ],
  'Which keyword is used to define a custom type alias in TypeScript?': [
    { content: 'interface', isCorrect: false },
    { content: 'type', isCorrect: true },
    { content: 'alias', isCorrect: false },
    { content: 'struct', isCorrect: false },
  ],
  'What does the "any" type represent in TypeScript?': [
    { content: 'A type that only accepts empty strings.', isCorrect: false },
    {
      content:
        'A type that turns off all compile-time type checking for that variable.',
      isCorrect: true,
    },
    {
      content: 'A specialized type representing an asynchronous Promise.',
      isCorrect: false,
    },
    {
      content: 'A layout type representing a responsive grid box.',
      isCorrect: false,
    },
  ],
  'How do you specify that a function does not return any value?': [
    { content: 'function myFunc(): null', isCorrect: false },
    { content: 'function myFunc(): void', isCorrect: true },
    { content: 'function myFunc(): undefined', isCorrect: false },
    { content: 'function myFunc(): never', isCorrect: false },
  ],
  'What is a generic in TypeScript?': [
    {
      content:
        'A way to create reusable components that can work over a variety of types.',
      isCorrect: true,
    },
    {
      content: 'A library that converts TS code to standard WebAssembly.',
      isCorrect: false,
    },
    {
      content: 'A primitive type representing floating point numbers.',
      isCorrect: false,
    },
    {
      content: 'A build script used to bundle multiple CSS styles.',
      isCorrect: false,
    },
  ],

  // NestJS Quiz
  'What design pattern does NestJS use heavily to construct its architecture?':
    [
      { content: 'Model-View-Controller (MVC) exclusively.', isCorrect: false },
      {
        content: 'Dependency Injection (DI) and modular architecture.',
        isCorrect: true,
      },
      {
        content: 'Prototype pattern for state machine replication.',
        isCorrect: false,
      },
      {
        content: 'Event-driven programming with raw websockets.',
        isCorrect: false,
      },
    ],
  'Which decorator is used to declare a NestJS provider/service?': [
    { content: '@Inject()', isCorrect: false },
    { content: '@Injectable()', isCorrect: true },
    { content: '@Provider()', isCorrect: false },
    { content: '@Service()', isCorrect: false },
  ],
  'What is the purpose of Controllers in NestJS?': [
    {
      content: 'To directly run database migrations and SQL queries.',
      isCorrect: false,
    },
    {
      content:
        'To handle incoming HTTP/WebSocket/gRPC requests and return responses to the client.',
      isCorrect: true,
    },
    {
      content: 'To encrypt cookies and apply security middleware.',
      isCorrect: false,
    },
    {
      content: 'To compile TypeScript code into JavaScript files.',
      isCorrect: false,
    },
  ],
  'How can you validate request payloads automatically in NestJS controllers?':
    [
      {
        content:
          'Using a global ValidationPipe combined with class-validator decorators on DTOs.',
        isCorrect: true,
      },
      {
        content:
          'By writing custom try-catch validation blocks in every single database service.',
        isCorrect: false,
      },
      {
        content: 'By configuring properties in the nests-cli.json file.',
        isCorrect: false,
      },
      {
        content: 'Using the standard Postgres database constraint assertions.',
        isCorrect: false,
      },
    ],
  'What is the role of Module decorators in a NestJS application?': [
    {
      content: 'To define custom CSS rules for specific components.',
      isCorrect: false,
    },
    {
      content:
        'To organize application structure into cohesive, modular blocks with declared controllers, providers, imports, and exports.',
      isCorrect: true,
    },
    {
      content: 'To establish cookie parsing credentials on incoming requests.',
      isCorrect: false,
    },
    { content: 'To manage CORS settings on HTTP requests.', isCorrect: false },
  ],

  // React Query Quiz
  'What is the primary hook used to fetch and cache data in React Query?': [
    { content: 'useEffect()', isCorrect: false },
    { content: 'useQuery()', isCorrect: true },
    { content: 'useFetch()', isCorrect: false },
    { content: 'useState()', isCorrect: false },
  ],
  'Which property controls how long query data is considered fresh?': [
    { content: 'gcTime', isCorrect: false },
    { content: 'staleTime', isCorrect: true },
    { content: 'cacheTime', isCorrect: false },
    { content: 'refetchInterval', isCorrect: false },
  ],
  'What does the gcTime option represent in TanStack Query?': [
    {
      content: 'The frequency of automatic background polling.',
      isCorrect: false,
    },
    {
      content:
        'The duration before unused query data is removed/garbage collected from the cache memory.',
      isCorrect: true,
    },
    {
      content: 'The compression ratio used when caching JSON data.',
      isCorrect: false,
    },
    { content: 'The network timeout for REST requests.', isCorrect: false },
  ],
  'Which hook is used to perform write/mutation operations on the server?': [
    { content: 'usePost()', isCorrect: false },
    { content: 'useMutation()', isCorrect: true },
    { content: 'useAction()', isCorrect: false },
    { content: 'useQueryClient()', isCorrect: false },
  ],
  'How can you manually trigger a refetch or invalidate a query?': [
    {
      content: 'Calling queryClient.invalidateQueries({ queryKey })',
      isCorrect: true,
    },
    {
      content:
        'Deleting the cache from local storage using localStorage.clear().',
      isCorrect: false,
    },
    {
      content: 'Refreshing the entire browser window manually.',
      isCorrect: false,
    },
    { content: 'Re-rendering the parent React Component.', isCorrect: false },
  ],

  // Tailwind CSS Quiz
  'What is the default utility-first CSS framework approach of Tailwind?': [
    {
      content:
        'Writing custom BEM-styled CSS declarations inside separate style files.',
      isCorrect: false,
    },
    {
      content:
        'Applying predefined utility classes directly in your HTML/React markup to style elements.',
      isCorrect: true,
    },
    {
      content:
        'Compiling SCSS components into modular grid systems automatically.',
      isCorrect: false,
    },
    {
      content:
        'Restricting style declarations to web-safe system fonts and components.',
      isCorrect: false,
    },
  ],
  'Which prefix is used to apply styles conditionally on hover states?': [
    { content: 'active:', isCorrect: false },
    { content: 'hover:', isCorrect: true },
    { content: 'focus:', isCorrect: false },
    { content: 'mouseover:', isCorrect: false },
  ],
  'How does Tailwind CSS v4 differ in styling and setup from previous versions?':
    [
      {
        content:
          'It completely removes Javascript config files in favor of standard CSS @theme configuration.',
        isCorrect: true,
      },
      {
        content:
          'It requires importing all classes inside the main.tsx bundle manually.',
        isCorrect: false,
      },
      {
        content: 'It drops flexbox utilities in favor of CSS grid only.',
        isCorrect: false,
      },
      {
        content: 'It does not support responsive screen prefixes anymore.',
        isCorrect: false,
      },
    ],
  'What utility class would you use to set a container to flex display?': [
    { content: 'display-flex', isCorrect: false },
    { content: 'flex', isCorrect: true },
    { content: 'flex-row', isCorrect: false },
    { content: 'block-flex', isCorrect: false },
  ],
};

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

  console.log(
    'Clearing existing quizzes and questions to ensure a fresh, consistent seed...',
  );
  await db.delete(schema.quizzes);

  {
    console.log('No quizzes found. Seeding default quizzes...');
    const insertedQuizzes = await db
      .insert(schema.quizzes)
      .values([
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
      ])
      .returning({ id: schema.quizzes.id, title: schema.quizzes.title });

    console.log(
      'Successfully seeded default quizzes! Now seeding questions...',
    );

    const tsQuiz = insertedQuizzes.find(
      (q) => q.title === 'Introduction to TypeScript',
    );
    const nestQuiz = insertedQuizzes.find(
      (q) => q.title === 'NestJS Architecture & Fundamentals',
    );
    const queryQuiz = insertedQuizzes.find(
      (q) => q.title === 'Mastering TanStack Query in React',
    );
    const cssQuiz = insertedQuizzes.find(
      (q) => q.title === 'Modern Styling with Tailwind CSS v4',
    );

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
          content:
            'Which keyword is used to define a custom type alias in TypeScript?',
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
          content:
            'How do you specify that a function does not return any value?',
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
          content:
            'What design pattern does NestJS use heavily to construct its architecture?',
          category: 'NestJS',
          pointValue: 10,
        },
        {
          quizId: nestQuiz.id,
          content:
            'Which decorator is used to declare a NestJS provider/service?',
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
          content:
            'How can you validate request payloads automatically in NestJS controllers?',
          category: 'NestJS',
          pointValue: 15,
        },
        {
          quizId: nestQuiz.id,
          content:
            'What is the role of Module decorators in a NestJS application?',
          category: 'NestJS',
          pointValue: 20,
        },
      );
    }

    if (queryQuiz) {
      sampleQuestions.push(
        {
          quizId: queryQuiz.id,
          content:
            'What is the primary hook used to fetch and cache data in React Query?',
          category: 'React Query',
          pointValue: 10,
        },
        {
          quizId: queryQuiz.id,
          content:
            'Which property controls how long query data is considered fresh?',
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
          content:
            'Which hook is used to perform write/mutation operations on the server?',
          category: 'React Query',
          pointValue: 15,
        },
        {
          quizId: queryQuiz.id,
          content:
            'How can you manually trigger a refetch or invalidate a query?',
          category: 'React Query',
          pointValue: 20,
        },
      );
    }

    if (cssQuiz) {
      sampleQuestions.push(
        {
          quizId: cssQuiz.id,
          content:
            'What is the default utility-first CSS framework approach of Tailwind?',
          category: 'Tailwind CSS',
          pointValue: 10,
        },
        {
          quizId: cssQuiz.id,
          content:
            'Which prefix is used to apply styles conditionally on hover states?',
          category: 'Tailwind CSS',
          pointValue: 10,
        },
        {
          quizId: cssQuiz.id,
          content:
            'How does Tailwind CSS v4 differ in styling and setup from previous versions?',
          category: 'Tailwind CSS',
          pointValue: 15,
        },
        {
          quizId: cssQuiz.id,
          content:
            'What utility class would you use to set a container to flex display?',
          category: 'Tailwind CSS',
          pointValue: 15,
        },
      );
    }

    if (sampleQuestions.length > 0) {
      const insertedQuestions = await db
        .insert(schema.questions)
        .values(sampleQuestions)
        .returning({
          id: schema.questions.id,
          content: schema.questions.content,
        });

      console.log(
        `Successfully seeded ${insertedQuestions.length} sample questions! Now seeding choice options...`,
      );

      const optionsToInsert = [];
      for (const question of insertedQuestions) {
        const optionsForThisQuestion = questionOptionsMap[question.content];
        if (optionsForThisQuestion) {
          for (const opt of optionsForThisQuestion) {
            optionsToInsert.push({
              questionId: question.id,
              content: opt.content,
              isCorrect: opt.isCorrect,
            });
          }
        } else {
          console.warn(
            `Warning: No options found for question: "${question.content}"`,
          );
        }
      }

      if (optionsToInsert.length > 0) {
        await db.insert(schema.options).values(optionsToInsert);
        console.log(
          `Successfully seeded ${optionsToInsert.length} choice options!`,
        );
      }
    }
  }

  await pool.end();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
