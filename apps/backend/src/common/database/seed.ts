import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as schema from './schema';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const seedData = [
  {
    title: 'Web Frontend Fundamentals',
    description:
      'Master the core building blocks of the web: HTML5, CSS3, and Accessibility.',
    duration: 15,
    questions: [
      {
        content: 'Which HTML element is used for the largest heading?',
        category: 'HTML',
        pointValue: 5,
        options: [
          { content: '<h1>', isCorrect: true },
          { content: '<h6>', isCorrect: false },
          { content: '<head>', isCorrect: false },
          { content: '<header>', isCorrect: false },
        ],
      },
      {
        content: 'What does CSS stand for?',
        category: 'CSS',
        pointValue: 5,
        options: [
          { content: 'Cascading Style Sheets', isCorrect: true },
          { content: 'Colorful Style Sheets', isCorrect: false },
          { content: 'Creative Style Sheets', isCorrect: false },
          { content: 'Computer Style Sheets', isCorrect: false },
        ],
      },
      {
        content:
          'Which attribute is used to provide alternative text for an image?',
        category: 'Accessibility',
        pointValue: 10,
        options: [
          { content: 'alt', isCorrect: true },
          { content: 'title', isCorrect: false },
          { content: 'src', isCorrect: false },
          { content: 'longdesc', isCorrect: false },
        ],
      },
      {
        content: 'What is the correct HTML for creating a hyperlink?',
        category: 'HTML',
        pointValue: 5,
        options: [
          {
            content: '<a href="http://example.com">Example</a>',
            isCorrect: true,
          },
          { content: '<a>http://example.com</a>', isCorrect: false },
          {
            content: '<link src="http://example.com">Example</link>',
            isCorrect: false,
          },
          {
            content: '<a url="http://example.com">Example</a>',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'How do you select an element with id "demo" in CSS?',
        category: 'CSS',
        pointValue: 10,
        options: [
          { content: '#demo', isCorrect: true },
          { content: '.demo', isCorrect: false },
          { content: 'demo', isCorrect: false },
          { content: '*demo', isCorrect: false },
        ],
      },
      {
        content:
          'Which CSS property is used to change the text color of an element?',
        category: 'CSS',
        pointValue: 5,
        options: [
          { content: 'color', isCorrect: true },
          { content: 'text-color', isCorrect: false },
          { content: 'fgcolor', isCorrect: false },
          { content: 'font-color', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of the <nav> tag?',
        category: 'HTML',
        pointValue: 10,
        options: [
          { content: 'To define a set of navigation links', isCorrect: true },
          { content: 'To create a side bar', isCorrect: false },
          { content: 'To display the website logo', isCorrect: false },
          { content: 'To define the main content area', isCorrect: false },
        ],
      },
      {
        content: 'What does WCAG stand for?',
        category: 'Accessibility',
        pointValue: 15,
        options: [
          { content: 'Web Content Accessibility Guidelines', isCorrect: true },
          { content: 'World Content Access Group', isCorrect: false },
          {
            content: 'Web Compatibility and Accessibility Guide',
            isCorrect: false,
          },
          { content: 'Window Control and Access Grid', isCorrect: false },
        ],
      },
      {
        content: 'Which CSS unit is relative to the font-size of the element?',
        category: 'CSS',
        pointValue: 15,
        options: [
          { content: 'em', isCorrect: true },
          { content: 'rem', isCorrect: false },
          { content: 'px', isCorrect: false },
          { content: 'vh', isCorrect: false },
        ],
      },
      {
        content: 'What is the "ARIA" acronym in web development?',
        category: 'Accessibility',
        pointValue: 20,
        options: [
          { content: 'Accessible Rich Internet Applications', isCorrect: true },
          {
            content: 'Advanced Responsive Interface Architecture',
            isCorrect: false,
          },
          {
            content: 'Automatic Runtime Interface Adjustment',
            isCorrect: false,
          },
          { content: 'Applied Real-time Information Access', isCorrect: false },
        ],
      },
      {
        content:
          'Which HTML5 element is used to specify a footer for a document or section?',
        category: 'HTML',
        pointValue: 5,
        options: [
          { content: '<footer>', isCorrect: true },
          { content: '<bottom>', isCorrect: false },
          { content: '<section-footer>', isCorrect: false },
          { content: '<end>', isCorrect: false },
        ],
      },
      {
        content:
          'In CSS, what is the default value of the "position" property?',
        category: 'CSS',
        pointValue: 10,
        options: [
          { content: 'static', isCorrect: true },
          { content: 'relative', isCorrect: false },
          { content: 'absolute', isCorrect: false },
          { content: 'fixed', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'Advanced JavaScript',
    description:
      'Test your knowledge on modern ES6+, closures, event loop, and asynchronous patterns.',
    duration: 20,
    questions: [
      {
        content:
          'Which of the following is NOT a way to declare a variable in JavaScript?',
        category: 'Fundamentals',
        pointValue: 5,
        options: [
          { content: 'set', isCorrect: true },
          { content: 'var', isCorrect: false },
          { content: 'let', isCorrect: false },
          { content: 'const', isCorrect: false },
        ],
      },
      {
        content: 'What is the output of `typeof null`?',
        category: 'Fundamentals',
        pointValue: 10,
        options: [
          { content: '"object"', isCorrect: true },
          { content: '"null"', isCorrect: false },
          { content: '"undefined"', isCorrect: false },
          { content: '"boolean"', isCorrect: false },
        ],
      },
      {
        content: 'What does "arrow function" inherit from its parent scope?',
        category: 'ES6+',
        pointValue: 15,
        options: [
          { content: 'The value of "this"', isCorrect: true },
          { content: 'Arguments object', isCorrect: false },
          { content: 'The prototype property', isCorrect: false },
          { content: 'The yield keyword context', isCorrect: false },
        ],
      },
      {
        content: 'What is a closure in JavaScript?',
        category: 'Fundamentals',
        pointValue: 20,
        options: [
          {
            content: 'A function bundled together with its lexical environment',
            isCorrect: true,
          },
          { content: 'A way to close a database connection', isCorrect: false },
          { content: 'A method to end a loop early', isCorrect: false },
          { content: 'A private class constructor', isCorrect: false },
        ],
      },
      {
        content:
          'Which keyword is used to wait for a Promise to settle inside an async function?',
        category: 'Async/Await',
        pointValue: 5,
        options: [
          { content: 'await', isCorrect: true },
          { content: 'wait', isCorrect: false },
          { content: 'hold', isCorrect: false },
          { content: 'promise', isCorrect: false },
        ],
      },
      {
        content: 'Which part of the Event Loop handles Promise callbacks?',
        category: 'Async/Await',
        pointValue: 20,
        options: [
          { content: 'Microtask Queue', isCorrect: true },
          { content: 'Macrotask Queue', isCorrect: false },
          { content: 'Call Stack', isCorrect: false },
          { content: 'Render Queue', isCorrect: false },
        ],
      },
      {
        content: 'What is the result of `[] + []`?',
        category: 'Fundamentals',
        pointValue: 15,
        options: [
          { content: '"" (Empty string)', isCorrect: true },
          { content: '0', isCorrect: false },
          { content: 'undefined', isCorrect: false },
          { content: 'NaN', isCorrect: false },
        ],
      },
      {
        content:
          'Which method creates a new array with the results of calling a function on every element?',
        category: 'ES6+',
        pointValue: 10,
        options: [
          { content: 'map()', isCorrect: true },
          { content: 'filter()', isCorrect: false },
          { content: 'forEach()', isCorrect: false },
          { content: 'reduce()', isCorrect: false },
        ],
      },
      {
        content: 'What does "Strict Mode" do in JavaScript?',
        category: 'Fundamentals',
        pointValue: 15,
        options: [
          {
            content: 'Throws more errors and prevents silent failures',
            isCorrect: true,
          },
          { content: 'Makes code run faster on the server', isCorrect: false },
          { content: 'Disables all asynchronous operations', isCorrect: false },
          { content: 'Encrypts the source code', isCorrect: false },
        ],
      },
      {
        content:
          "Which object property is used to access an object's prototype?",
        category: 'Prototypes',
        pointValue: 15,
        options: [
          { content: '__proto__', isCorrect: true },
          { content: '[[Prototype]]', isCorrect: false },
          { content: 'prototype', isCorrect: false },
          { content: 'super', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of `Object.freeze()`?',
        category: 'Prototypes',
        pointValue: 20,
        options: [
          {
            content: 'Prevents any modification to an object',
            isCorrect: true,
          },
          { content: 'Compresses the object size', isCorrect: false },
          { content: 'Locks the object in memory only', isCorrect: false },
          {
            content: 'Makes the object read-only for certain users',
            isCorrect: false,
          },
        ],
      },
      {
        content:
          'What is the primary use of the "Spread Operator" (...) with arrays?',
        category: 'ES6+',
        pointValue: 10,
        options: [
          { content: 'To clone or merge arrays', isCorrect: true },
          { content: 'To delete elements from an array', isCorrect: false },
          { content: 'To sort an array automatically', isCorrect: false },
          { content: 'To encrypt array content', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'TypeScript for Professionals',
    description:
      'Challenge your understanding of strict typing, interfaces, generics, and utility types.',
    duration: 15,
    questions: [
      {
        content: 'What is the main purpose of TypeScript?',
        category: 'Type System',
        pointValue: 5,
        options: [
          { content: 'To add static typing to JavaScript', isCorrect: true },
          { content: 'To replace JavaScript in browsers', isCorrect: false },
          { content: 'To manage database connections', isCorrect: false },
          { content: 'To compile CSS files', isCorrect: false },
        ],
      },
      {
        content:
          'Which utility type creates a type with all properties of T set to optional?',
        category: 'Type System',
        pointValue: 15,
        options: [
          { content: 'Partial<T>', isCorrect: true },
          { content: 'Required<T>', isCorrect: false },
          { content: 'Readonly<T>', isCorrect: false },
          { content: 'Pick<T, K>', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Discriminated Union" in TypeScript?',
        category: 'Advanced Types',
        pointValue: 20,
        options: [
          {
            content:
              'A union type with a common literal property used as a guard',
            isCorrect: true,
          },
          {
            content: 'A way to discriminate against certain data types',
            isCorrect: false,
          },
          { content: 'An array of strings and numbers', isCorrect: false },
          {
            content: 'A type that can only be used in classes',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'How do you define a Generic function in TypeScript?',
        category: 'Generics',
        pointValue: 15,
        options: [
          { content: 'function identity<T>(arg: T): T', isCorrect: true },
          {
            content: 'function identity(arg: generic): generic',
            isCorrect: false,
          },
          { content: 'function identity(arg: any): any', isCorrect: false },
          { content: 'function identity<generic>(): void', isCorrect: false },
        ],
      },
      {
        content: 'What does the "unknown" type represent compared to "any"?',
        category: 'Type System',
        pointValue: 20,
        options: [
          {
            content: 'It is type-safe "any" - requires a type check before use',
            isCorrect: true,
          },
          { content: 'It is exactly the same as "any"', isCorrect: false },
          { content: 'It only allows null and undefined', isCorrect: false },
          {
            content: 'It represents a value that is never returned',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'Which keyword is used to implement an interface in a class?',
        category: 'Type System',
        pointValue: 5,
        options: [
          { content: 'implements', isCorrect: true },
          { content: 'extends', isCorrect: false },
          { content: 'interface', isCorrect: false },
          { content: 'uses', isCorrect: false },
        ],
      },
      {
        content: 'How can you exclude "null" and "undefined" from a type T?',
        category: 'Advanced Types',
        pointValue: 15,
        options: [
          { content: 'NonNullable<T>', isCorrect: true },
          { content: 'Exclude<T, null>', isCorrect: false },
          { content: 'Omit<T, null>', isCorrect: false },
          { content: 'Strict<T>', isCorrect: false },
        ],
      },
      {
        content: 'What is the "readonly" modifier used for?',
        category: 'Type System',
        pointValue: 10,
        options: [
          {
            content:
              'Preventing modification of a property after initialization',
            isCorrect: true,
          },
          {
            content: 'Making a variable accessible only in the browser',
            isCorrect: false,
          },
          { content: 'Hiding a property from the console', isCorrect: false },
          { content: 'Speeding up property access', isCorrect: false },
        ],
      },
      {
        content: 'Which decorator can be used on a class in TypeScript?',
        category: 'Decorators',
        pointValue: 20,
        options: [
          { content: 'Class Decorator', isCorrect: true },
          { content: 'Style Decorator', isCorrect: false },
          { content: 'Network Decorator', isCorrect: false },
          { content: 'Variable Decorator', isCorrect: false },
        ],
      },
      {
        content: 'What is a "tuple" in TypeScript?',
        category: 'Type System',
        pointValue: 10,
        options: [
          {
            content: 'An array with fixed number of elements of specific types',
            isCorrect: true,
          },
          { content: 'A special type of string', isCorrect: false },
          { content: 'A function that returns two values', isCorrect: false },
          { content: 'A type of database record', isCorrect: false },
        ],
      },
      {
        content:
          'How do you tell the compiler that a variable is definitely not null (assertion)?',
        category: 'Configuration',
        pointValue: 15,
        options: [
          { content: 'Using the "!" operator', isCorrect: true },
          { content: 'Using the "?" operator', isCorrect: false },
          { content: 'Using the "assert" keyword', isCorrect: false },
          { content: 'Using "typeof"', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of the "tsconfig.json" file?',
        category: 'Configuration',
        pointValue: 10,
        options: [
          {
            content: 'To specify compiler options and project settings',
            isCorrect: true,
          },
          { content: 'To store user credentials', isCorrect: false },
          { content: 'To define database schemas', isCorrect: false },
          { content: 'To manage npm dependencies', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'React.js Power',
    description:
      'Test your React expertise: Hooks, Context API, state management, and reconciliation.',
    duration: 18,
    questions: [
      {
        content:
          'Which hook is used to manage side effects in functional components?',
        category: 'Hooks',
        pointValue: 5,
        options: [
          { content: 'useEffect', isCorrect: true },
          { content: 'useState', isCorrect: false },
          { content: 'useContext', isCorrect: false },
          { content: 'useReducer', isCorrect: false },
        ],
      },
      {
        content: 'What is the "Virtual DOM" in React?',
        category: 'Performance',
        pointValue: 15,
        options: [
          {
            content: 'A lightweight copy of the real DOM in memory',
            isCorrect: true,
          },
          {
            content: 'A separate browser window for testing',
            isCorrect: false,
          },
          { content: 'An external library for styling', isCorrect: false },
          { content: 'A way to run React on mobile devices', isCorrect: false },
        ],
      },
      {
        content:
          'Which hook is used to pass data through the component tree without prop-drilling?',
        category: 'Context',
        pointValue: 10,
        options: [
          { content: 'useContext', isCorrect: true },
          { content: 'useMemo', isCorrect: false },
          { content: 'useRef', isCorrect: false },
          { content: 'useData', isCorrect: false },
        ],
      },
      {
        content:
          "How do you prevent a component from re-rendering when props haven't changed?",
        category: 'Performance',
        pointValue: 20,
        options: [
          { content: 'React.memo()', isCorrect: true },
          { content: 'useEffect()', isCorrect: false },
          { content: 'useRef()', isCorrect: false },
          { content: 'useState()', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of "keys" in React lists?',
        category: 'Performance',
        pointValue: 10,
        options: [
          {
            content: 'To uniquely identify elements for efficient DOM updates',
            isCorrect: true,
          },
          { content: 'To encrypt list items', isCorrect: false },
          { content: 'To style items differently', isCorrect: false },
          { content: 'To sort items automatically', isCorrect: false },
        ],
      },
      {
        content:
          'What is the first argument passed to a "reducer" function in `useReducer`?',
        category: 'Hooks',
        pointValue: 15,
        options: [
          { content: 'The current state', isCorrect: true },
          { content: 'The action object', isCorrect: false },
          { content: 'The dispatch function', isCorrect: false },
          { content: 'The initial state', isCorrect: false },
        ],
      },
      {
        content:
          "Which hook would you use to store a mutable value that doesn't trigger re-renders?",
        category: 'Hooks',
        pointValue: 15,
        options: [
          { content: 'useRef', isCorrect: true },
          { content: 'useMemo', isCorrect: false },
          { content: 'useCallback', isCorrect: false },
          { content: 'useState', isCorrect: false },
        ],
      },
      {
        content: 'What is "Prop Drilling"?',
        category: 'Context',
        pointValue: 10,
        options: [
          {
            content: 'Passing data through multiple layers of components',
            isCorrect: true,
          },
          { content: 'A tool for measuring performance', isCorrect: false },
          { content: 'A way to inject CSS into components', isCorrect: false },
          { content: 'A security vulnerability in React', isCorrect: false },
        ],
      },
      {
        content: 'How can you catch errors in child component trees?',
        category: 'Performance',
        pointValue: 20,
        options: [
          { content: 'Error Boundaries', isCorrect: true },
          { content: 'Try-Catch blocks in render', isCorrect: false },
          { content: 'useEffect with error dependency', isCorrect: false },
          { content: 'A global window.onerror handler', isCorrect: false },
        ],
      },
      {
        content: 'What does "JSX" stand for?',
        category: 'Performance',
        pointValue: 5,
        options: [
          { content: 'JavaScript XML', isCorrect: true },
          { content: 'JavaScript Extension', isCorrect: false },
          { content: 'JSON Syntax XML', isCorrect: false },
          { content: 'JavaScript X-platform', isCorrect: false },
        ],
      },
      {
        content:
          'Which hook returns a memoized version of a callback function?',
        category: 'Hooks',
        pointValue: 15,
        options: [
          { content: 'useCallback', isCorrect: true },
          { content: 'useMemo', isCorrect: false },
          { content: 'useRef', isCorrect: false },
          { content: 'useFunction', isCorrect: false },
        ],
      },
      {
        content: 'What is "Strict Mode" in React?',
        category: 'Performance',
        pointValue: 10,
        options: [
          {
            content:
              'A tool for highlighting potential problems in an application',
            isCorrect: true,
          },
          { content: 'A way to enforce TypeScript usage', isCorrect: false },
          { content: 'A setting to disable all hooks', isCorrect: false },
          {
            content: 'A mode that makes React run in a single thread',
            isCorrect: false,
          },
        ],
      },
    ],
  },
  {
    title: 'NestJS Backend Development',
    description:
      'Learn NestJS architecture: Dependency Injection, Controllers, Providers, and Guards.',
    duration: 20,
    questions: [
      {
        content: 'Which decorator is required for every NestJS module?',
        category: 'Modules',
        pointValue: 5,
        options: [
          { content: '@Module()', isCorrect: true },
          { content: '@Controller()', isCorrect: false },
          { content: '@Injectable()', isCorrect: false },
          { content: '@NestModule()', isCorrect: false },
        ],
      },
      {
        content: 'What is the main role of a Controller in NestJS?',
        category: 'DI',
        pointValue: 10,
        options: [
          {
            content: 'Handling incoming requests and returning responses',
            isCorrect: true,
          },
          { content: 'Directly querying the database', isCorrect: false },
          { content: 'Defining application configuration', isCorrect: false },
          { content: 'Managing CSS styles for the server', isCorrect: false },
        ],
      },
      {
        content: 'How is Dependency Injection performed in NestJS?',
        category: 'DI',
        pointValue: 15,
        options: [
          { content: 'Through the constructor of a class', isCorrect: true },
          { content: 'Via global variable access', isCorrect: false },
          { content: 'Using a manual "new Service()" call', isCorrect: false },
          {
            content: 'By importing files directly into methods',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'What is a "Guard" used for in NestJS?',
        category: 'Middleware',
        pointValue: 20,
        options: [
          {
            content: 'Authentication and Authorization logic',
            isCorrect: true,
          },
          { content: 'Logging request duration', isCorrect: false },
          { content: 'Transforming response data', isCorrect: false },
          { content: 'Managing database transactions', isCorrect: false },
        ],
      },
      {
        content: 'Which interface must an Interceptor implement?',
        category: 'Middleware',
        pointValue: 15,
        options: [
          { content: 'NestInterceptor', isCorrect: true },
          { content: 'CanActivate', isCorrect: false },
          { content: 'PipeTransform', isCorrect: false },
          { content: 'MiddlewareConsumer', isCorrect: false },
        ],
      },
      {
        content: 'What does a "Pipe" do in NestJS?',
        category: 'Middleware',
        pointValue: 15,
        options: [
          { content: 'Data transformation and validation', isCorrect: true },
          { content: 'Serving static files', isCorrect: false },
          { content: 'Encrypting HTTP headers', isCorrect: false },
          { content: 'Routing requests to controllers', isCorrect: false },
        ],
      },
      {
        content:
          'Which decorator marks a class as a provider that can be managed by the Nest IoC container?',
        category: 'DI',
        pointValue: 10,
        options: [
          { content: '@Injectable()', isCorrect: true },
          { content: '@Provider()', isCorrect: false },
          { content: '@Service()', isCorrect: false },
          { content: '@Component()', isCorrect: false },
        ],
      },
      {
        content: 'How do you create a dynamic module in NestJS?',
        category: 'Modules',
        pointValue: 20,
        options: [
          {
            content: 'By defining a static register() or forRoot() method',
            isCorrect: true,
          },
          { content: 'By using the "dynamic" keyword', isCorrect: false },
          {
            content: 'By importing it at runtime using "require"',
            isCorrect: false,
          },
          { content: 'Modules cannot be dynamic in NestJS', isCorrect: false },
        ],
      },
      {
        content:
          'What is the purpose of the "main.ts" file in a NestJS project?',
        category: 'Modules',
        pointValue: 5,
        options: [
          {
            content: 'To bootstrap the application using NestFactory',
            isCorrect: true,
          },
          { content: 'To define database migrations', isCorrect: false },
          { content: 'To store environment variables', isCorrect: false },
          { content: 'To list all dependencies', isCorrect: false },
        ],
      },
      {
        content: 'Which utility is commonly used for validation in NestJS?',
        category: 'Middleware',
        pointValue: 10,
        options: [
          { content: 'class-validator', isCorrect: true },
          { content: 'lodash', isCorrect: false },
          { content: 'axios', isCorrect: false },
          { content: 'bcrypt', isCorrect: false },
        ],
      },
      {
        content: 'What is the default scope of a NestJS provider?',
        category: 'DI',
        pointValue: 15,
        options: [
          { content: 'Singleton', isCorrect: true },
          { content: 'Request-scoped', isCorrect: false },
          { content: 'Transient', isCorrect: false },
          { content: 'Global', isCorrect: false },
        ],
      },
      {
        content: 'How can you handle global exceptions in NestJS?',
        category: 'Middleware',
        pointValue: 20,
        options: [
          { content: 'Using Exception Filters', isCorrect: true },
          { content: 'Using a try-catch in main.ts', isCorrect: false },
          {
            content: 'By setting an "error" property in app.module',
            isCorrect: false,
          },
          { content: 'Exceptions are handled by the OS', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'Node.js Runtime Deep Dive',
    description:
      'Explore the internals of Node.js: Event Loop, Streams, and Buffer management.',
    duration: 12,
    questions: [
      {
        content: 'Node.js is built on which JavaScript engine?',
        category: 'Core Modules',
        pointValue: 5,
        options: [
          { content: 'V8 (Chrome)', isCorrect: true },
          { content: 'SpiderMonkey (Firefox)', isCorrect: false },
          { content: 'Chakra (Edge)', isCorrect: false },
          { content: 'JavaScriptCore (Safari)', isCorrect: false },
        ],
      },
      {
        content: 'Which core module is used for handling file paths?',
        category: 'Core Modules',
        pointValue: 5,
        options: [
          { content: 'path', isCorrect: true },
          { content: 'fs', isCorrect: false },
          { content: 'url', isCorrect: false },
          { content: 'os', isCorrect: false },
        ],
      },
      {
        content: 'What is the "libuv" library used for in Node.js?',
        category: 'Event Loop',
        pointValue: 20,
        options: [
          {
            content: 'Asynchronous I/O and event loop management',
            isCorrect: true,
          },
          { content: 'Rendering HTML templates', isCorrect: false },
          { content: 'Managing npm packages', isCorrect: false },
          { content: 'Compiling C++ to JS', isCorrect: false },
        ],
      },
      {
        content: 'What does "non-blocking I/O" mean?',
        category: 'Event Loop',
        pointValue: 15,
        options: [
          {
            content: "Operations don't stop the execution of the program",
            isCorrect: true,
          },
          { content: 'Input and output are disabled', isCorrect: false },
          {
            content: 'The program waits for each task to finish',
            isCorrect: false,
          },
          { content: 'Data is written directly to memory', isCorrect: false },
        ],
      },
      {
        content: 'Which object is used to handle binary data in Node.js?',
        category: 'Buffer',
        pointValue: 10,
        options: [
          { content: 'Buffer', isCorrect: true },
          { content: 'ArrayBuffer', isCorrect: false },
          { content: 'BinaryArray', isCorrect: false },
          { content: 'Stream', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Stream" in Node.js?',
        category: 'Streams',
        pointValue: 15,
        options: [
          {
            content: 'An abstract interface for working with streaming data',
            isCorrect: true,
          },
          { content: 'A way to play videos in the terminal', isCorrect: false },
          { content: 'A real-time connection to a database', isCorrect: false },
          { content: 'A type of recursive function', isCorrect: false },
        ],
      },
      {
        content:
          'Which method is used to read the entire content of a file synchronously?',
        category: 'Core Modules',
        pointValue: 10,
        options: [
          { content: 'fs.readFileSync()', isCorrect: true },
          { content: 'fs.read()', isCorrect: false },
          { content: 'fs.getContent()', isCorrect: false },
          { content: 'fs.loadSync()', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of `process.nextTick()`?',
        category: 'Event Loop',
        pointValue: 20,
        options: [
          {
            content:
              'To schedule a callback to run in the next iteration of the event loop',
            isCorrect: true,
          },
          { content: 'To stop the process immediately', isCorrect: false },
          { content: 'To measure performance', isCorrect: false },
          { content: 'To wait for 1 millisecond', isCorrect: false },
        ],
      },
      {
        content: 'How do you export a module in CommonJS?',
        category: 'Core Modules',
        pointValue: 5,
        options: [
          { content: 'module.exports = ...', isCorrect: true },
          { content: 'export default ...', isCorrect: false },
          { content: 'export ...', isCorrect: false },
          { content: 'exports.all = ...', isCorrect: false },
        ],
      },
      {
        content:
          'Which event is emitted when an unhandled Promise rejection occurs?',
        category: 'Event Loop',
        pointValue: 20,
        options: [
          { content: 'unhandledRejection', isCorrect: true },
          { content: 'uncaughtException', isCorrect: false },
          { content: 'promiseError', isCorrect: false },
          { content: 'rejectionHandled', isCorrect: false },
        ],
      },
      {
        content: 'What is "REPL" in Node.js?',
        category: 'Core Modules',
        pointValue: 10,
        options: [
          { content: 'Read-Eval-Print Loop', isCorrect: true },
          {
            content: 'Runtime Environment for Programming Languages',
            isCorrect: false,
          },
          { content: 'Real-time Event Process Library', isCorrect: false },
          { content: 'Responsive Element Position Layout', isCorrect: false },
        ],
      },
      {
        content: 'What is the role of the "package.json" file?',
        category: 'Core Modules',
        pointValue: 5,
        options: [
          {
            content: 'To manage metadata and dependencies of a project',
            isCorrect: true,
          },
          { content: 'To store source code', isCorrect: false },
          { content: 'To define CSS variables', isCorrect: false },
          { content: 'To configure the operating system', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'PostgreSQL & SQL Mastery',
    description:
      'Relational database concepts: Joins, Indexing, Transactions, and Normalization.',
    duration: 15,
    questions: [
      {
        content: 'What does SQL stand for?',
        category: 'DDL/DML',
        pointValue: 5,
        options: [
          { content: 'Structured Query Language', isCorrect: true },
          { content: 'Simple Query Language', isCorrect: false },
          { content: 'Stylish Question Language', isCorrect: false },
          { content: 'Standard Query Logic', isCorrect: false },
        ],
      },
      {
        content:
          'Which JOIN returns all rows from the left table even if there are no matches in the right?',
        category: 'DDL/DML',
        pointValue: 10,
        options: [
          { content: 'LEFT JOIN', isCorrect: true },
          { content: 'RIGHT JOIN', isCorrect: false },
          { content: 'INNER JOIN', isCorrect: false },
          { content: 'FULL JOIN', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Primary Key"?',
        category: 'DDL/DML',
        pointValue: 5,
        options: [
          {
            content: 'A unique identifier for each row in a table',
            isCorrect: true,
          },
          { content: 'The first column of any table', isCorrect: false },
          { content: 'A key used for encryption', isCorrect: false },
          { content: 'A column that allows null values', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of an INDEX in a database?',
        category: 'Indexing',
        pointValue: 15,
        options: [
          { content: 'To speed up data retrieval operations', isCorrect: true },
          { content: 'To save disk space', isCorrect: false },
          { content: 'To encrypt table content', isCorrect: false },
          { content: 'To prevent duplicate rows', isCorrect: false },
        ],
      },
      {
        content: 'What does ACID stand for in database transactions?',
        category: 'Transactions',
        pointValue: 20,
        options: [
          {
            content: 'Atomicity, Consistency, Isolation, Durability',
            isCorrect: true,
          },
          {
            content: 'Accuracy, Completeness, Integrity, Dependability',
            isCorrect: false,
          },
          { content: 'Action, Commit, Insert, Delete', isCorrect: false },
          { content: 'Authority, Control, Index, Data', isCorrect: false },
        ],
      },
      {
        content:
          'Which command is used to remove all records from a table without deleting the table itself?',
        category: 'DDL/DML',
        pointValue: 10,
        options: [
          { content: 'TRUNCATE', isCorrect: true },
          { content: 'DROP', isCorrect: false },
          { content: 'DELETE TABLE', isCorrect: false },
          { content: 'REMOVE', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Foreign Key"?',
        category: 'DDL/DML',
        pointValue: 10,
        options: [
          {
            content: 'A column that creates a relationship between two tables',
            isCorrect: true,
          },
          { content: 'A key imported from another database', isCorrect: false },
          { content: 'A key used for international data', isCorrect: false },
          { content: 'A secret column', isCorrect: false },
        ],
      },
      {
        content: 'What is "Normalisation" in databases?',
        category: 'Indexing',
        pointValue: 15,
        options: [
          {
            content: 'Organizing data to reduce redundancy and dependency',
            isCorrect: true,
          },
          { content: 'Converting all text to uppercase', isCorrect: false },
          {
            content: 'Setting default values for all columns',
            isCorrect: false,
          },
          {
            content: 'Making the database accessible to all users',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'Which SQL keyword is used to sort the result-set?',
        category: 'DDL/DML',
        pointValue: 5,
        options: [
          { content: 'ORDER BY', isCorrect: true },
          { content: 'SORT BY', isCorrect: false },
          { content: 'ARRANGE', isCorrect: false },
          { content: 'GROUP BY', isCorrect: false },
        ],
      },
      {
        content: 'How do you select only unique values from a column?',
        category: 'DDL/DML',
        pointValue: 10,
        options: [
          { content: 'SELECT DISTINCT', isCorrect: true },
          { content: 'SELECT UNIQUE', isCorrect: false },
          { content: 'SELECT DIFFERENT', isCorrect: false },
          { content: 'SELECT ONLY', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Transaction" in SQL?',
        category: 'Transactions',
        pointValue: 20,
        options: [
          {
            content: 'A unit of work that is performed against a database',
            isCorrect: true,
          },
          { content: 'Any SELECT query', isCorrect: false },
          { content: 'A log of user actions', isCorrect: false },
          { content: 'The process of backing up data', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of the GROUP BY statement?',
        category: 'DDL/DML',
        pointValue: 15,
        options: [
          {
            content:
              'To group rows that have the same values into summary rows',
            isCorrect: true,
          },
          { content: 'To sort data alphabetically', isCorrect: false },
          { content: 'To combine two tables', isCorrect: false },
          { content: 'To create a sub-database', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'Docker & DevOps Essentials',
    description:
      'Master containerization with Docker and understand CI/CD workflows.',
    duration: 15,
    questions: [
      {
        content: 'What is a Docker Image?',
        category: 'Containers',
        pointValue: 10,
        options: [
          {
            content:
              'A read-only template with instructions for creating a container',
            isCorrect: true,
          },
          {
            content: 'A screenshot of a running application',
            isCorrect: false,
          },
          { content: 'A compressed ZIP file of source code', isCorrect: false },
          { content: 'A configuration file for the server', isCorrect: false },
        ],
      },
      {
        content: 'Which command is used to build an image from a Dockerfile?',
        category: 'Containers',
        pointValue: 10,
        options: [
          { content: 'docker build', isCorrect: true },
          { content: 'docker create', isCorrect: false },
          { content: 'docker image-new', isCorrect: false },
          { content: 'docker make', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of "Docker Compose"?',
        category: 'Orchestration',
        pointValue: 15,
        options: [
          {
            content: 'Defining and running multi-container applications',
            isCorrect: true,
          },
          {
            content: 'Editing source code inside containers',
            isCorrect: false,
          },
          { content: 'Monitoring server performance', isCorrect: false },
          { content: 'Automating git commits', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Volume" in Docker?',
        category: 'Containers',
        pointValue: 15,
        options: [
          {
            content: 'A mechanism for persisting data generated by containers',
            isCorrect: true,
          },
          {
            content: 'The amount of RAM used by a container',
            isCorrect: false,
          },
          { content: 'The network bandwidth limit', isCorrect: false },
          { content: 'A measure of CPU utilization', isCorrect: false },
        ],
      },
      {
        content: 'What does CI/CD stand for?',
        category: 'CI/CD',
        pointValue: 10,
        options: [
          {
            content: 'Continuous Integration and Continuous Deployment',
            isCorrect: true,
          },
          { content: 'Code Inspection and Code Delivery', isCorrect: false },
          { content: 'Computer Interface and Cloud Data', isCorrect: false },
          {
            content: 'Correct Implementation and Constant Debugging',
            isCorrect: false,
          },
        ],
      },
      {
        content:
          'Which instruction in a Dockerfile defines the default command to run when the container starts?',
        category: 'Containers',
        pointValue: 15,
        options: [
          { content: 'CMD', isCorrect: true },
          { content: 'RUN', isCorrect: false },
          { content: 'ENTRY', isCorrect: false },
          { content: 'START', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Layer" in a Docker image?',
        category: 'Containers',
        pointValue: 20,
        options: [
          {
            content:
              'A change to an image, represented by an instruction in the Dockerfile',
            isCorrect: true,
          },
          {
            content: 'A security firewall around the container',
            isCorrect: false,
          },
          { content: 'A type of network protocol', isCorrect: false },
          { content: 'The operating system kernel', isCorrect: false },
        ],
      },
      {
        content: 'How do you see all running containers?',
        category: 'Containers',
        pointValue: 5,
        options: [
          { content: 'docker ps', isCorrect: true },
          { content: 'docker list', isCorrect: false },
          { content: 'docker containers', isCorrect: false },
          { content: 'docker status', isCorrect: false },
        ],
      },
      {
        content: 'What is the "hub.docker.com" website?',
        category: 'Containers',
        pointValue: 5,
        options: [
          {
            content: 'A public registry for sharing Docker images',
            isCorrect: true,
          },
          { content: 'A documentation site for DevOps', isCorrect: false },
          { content: 'A cloud hosting provider', isCorrect: false },
          { content: 'A social network for developers', isCorrect: false },
        ],
      },
      {
        content: 'What is "Infrastructure as Code" (IaC)?',
        category: 'CI/CD',
        pointValue: 20,
        options: [
          {
            content:
              'Managing infrastructure using configuration files rather than manual processes',
            isCorrect: true,
          },
          { content: 'Writing code for servers in Assembly', isCorrect: false },
          { content: 'Using a GUI to configure networks', isCorrect: false },
          {
            content: 'Printing out the source code for the hardware',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'Which command is used to pull an image from a registry?',
        category: 'Containers',
        pointValue: 10,
        options: [
          { content: 'docker pull', isCorrect: true },
          { content: 'docker get', isCorrect: false },
          { content: 'docker download', isCorrect: false },
          { content: 'docker fetch', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of the ".dockerignore" file?',
        category: 'Containers',
        pointValue: 15,
        options: [
          {
            content: 'To exclude files/directories from the build context',
            isCorrect: true,
          },
          { content: 'To hide secrets from the terminal', isCorrect: false },
          { content: 'To disable certain Docker commands', isCorrect: false },
          {
            content: 'To ignore errors during container execution',
            isCorrect: false,
          },
        ],
      },
    ],
  },
  {
    title: 'Git Mastery & Workflow',
    description:
      'Learn Git internals, branching strategies, and efficient collaboration techniques.',
    duration: 10,
    questions: [
      {
        content: 'What is the command to initialize a new Git repository?',
        category: 'Branching',
        pointValue: 5,
        options: [
          { content: 'git init', isCorrect: true },
          { content: 'git create', isCorrect: false },
          { content: 'git start', isCorrect: false },
          { content: 'git new', isCorrect: false },
        ],
      },
      {
        content: 'How do you stage all modified files for a commit?',
        category: 'Branching',
        pointValue: 5,
        options: [
          { content: 'git add .', isCorrect: true },
          { content: 'git commit -a', isCorrect: false },
          { content: 'git stage --all', isCorrect: false },
          { content: 'git save', isCorrect: false },
        ],
      },
      {
        content: 'What is the difference between "git merge" and "git rebase"?',
        category: 'Branching',
        pointValue: 20,
        options: [
          {
            content:
              'Merge preserves history exactly as it happened; Rebase rewrites history to be linear',
            isCorrect: true,
          },
          {
            content: 'Merge is for local branches; Rebase is for remote',
            isCorrect: false,
          },
          { content: 'Merge is faster; Rebase is safer', isCorrect: false },
          { content: 'There is no difference', isCorrect: false },
        ],
      },
      {
        content: 'What is "HEAD" in Git?',
        category: 'Internals',
        pointValue: 15,
        options: [
          {
            content: 'A pointer to the current branch/commit',
            isCorrect: true,
          },
          { content: 'The first commit in a repository', isCorrect: false },
          { content: 'The master branch', isCorrect: false },
          { content: 'A command to see the top of a file', isCorrect: false },
        ],
      },
      {
        content:
          'Which command is used to move changes from a temporary area back to the working directory?',
        category: 'Branching',
        pointValue: 15,
        options: [
          { content: 'git stash pop', isCorrect: true },
          { content: 'git restore', isCorrect: false },
          { content: 'git revert', isCorrect: false },
          { content: 'git unstage', isCorrect: false },
        ],
      },
      {
        content: 'What does "git cherry-pick" do?',
        category: 'Conflict Resolution',
        pointValue: 20,
        options: [
          {
            content:
              'Applies the changes introduced by some existing commits to the current branch',
            isCorrect: true,
          },
          {
            content: 'Selects the best version of a file automatically',
            isCorrect: false,
          },
          { content: 'Deletes unnecessary branches', isCorrect: false },
          { content: 'Syncs the repository with a remote', isCorrect: false },
        ],
      },
      {
        content: 'How do you check the commit history?',
        category: 'Branching',
        pointValue: 5,
        options: [
          { content: 'git log', isCorrect: true },
          { content: 'git history', isCorrect: false },
          { content: 'git show', isCorrect: false },
          { content: 'git commits', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Conflict" in Git?',
        category: 'Conflict Resolution',
        pointValue: 10,
        options: [
          {
            content:
              'When two branches have changes in the same line of a file',
            isCorrect: true,
          },
          { content: 'When the server is down', isCorrect: false },
          { content: 'When you forget your password', isCorrect: false },
          { content: 'When you delete a file by mistake', isCorrect: false },
        ],
      },
      {
        content:
          'Which command is used to download objects and refs from another repository?',
        category: 'Branching',
        pointValue: 10,
        options: [
          { content: 'git fetch', isCorrect: true },
          { content: 'git pull', isCorrect: false },
          { content: 'git clone', isCorrect: false },
          { content: 'git sync', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of the ".gitignore" file?',
        category: 'Branching',
        pointValue: 10,
        options: [
          {
            content: 'To specify which files Git should ignore',
            isCorrect: true,
          },
          { content: 'To store encrypted passwords', isCorrect: false },
          { content: 'To list all project contributors', isCorrect: false },
          { content: 'To define project dependencies', isCorrect: false },
        ],
      },
      {
        content: 'How do you create a new branch and switch to it immediately?',
        category: 'Branching',
        pointValue: 10,
        options: [
          { content: 'git checkout -b <name>', isCorrect: true },
          { content: 'git branch <name> --switch', isCorrect: false },
          { content: 'git new-branch <name>', isCorrect: false },
          { content: 'git switch -n <name>', isCorrect: false },
        ],
      },
      {
        content: 'What is "git reflog" used for?',
        category: 'Internals',
        pointValue: 20,
        options: [
          {
            content: 'To record when the tips of branches were updated',
            isCorrect: true,
          },
          {
            content: 'To log all HTTP requests to the server',
            isCorrect: false,
          },
          { content: 'To list all deleted files', isCorrect: false },
          { content: 'To see the size of each commit', isCorrect: false },
        ],
      },
    ],
  },
  {
    title: 'Software Security & OWASP',
    description:
      'Understand common web vulnerabilities and how to protect your applications.',
    duration: 15,
    questions: [
      {
        content: 'What does "XSS" stand for?',
        category: 'OWASP',
        pointValue: 15,
        options: [
          { content: 'Cross-Site Scripting', isCorrect: true },
          { content: 'Extensible Style Sheets', isCorrect: false },
          { content: 'Extra Secure Sockets', isCorrect: false },
          { content: 'X-platform Security System', isCorrect: false },
        ],
      },
      {
        content:
          'Which vulnerability allows an attacker to execute arbitrary SQL code?',
        category: 'OWASP',
        pointValue: 15,
        options: [
          { content: 'SQL Injection', isCorrect: true },
          { content: 'Cross-Site Request Forgery', isCorrect: false },
          { content: 'Insecure Direct Object Reference', isCorrect: false },
          { content: 'Security Misconfiguration', isCorrect: false },
        ],
      },
      {
        content: 'What is the purpose of a "Salt" in password hashing?',
        category: 'Encryption',
        pointValue: 20,
        options: [
          {
            content:
              'To prevent rainbow table attacks by adding random data to each password',
            isCorrect: true,
          },
          { content: 'To make the hash shorter', isCorrect: false },
          { content: 'To encrypt the password twice', isCorrect: false },
          { content: 'To speed up the hashing process', isCorrect: false },
        ],
      },
      {
        content: 'What does "JWT" stand for?',
        category: 'JWT',
        pointValue: 10,
        options: [
          { content: 'JSON Web Token', isCorrect: true },
          { content: 'Java Web Technology', isCorrect: false },
          { content: 'Joined Web Transport', isCorrect: false },
          { content: 'Just-in-Time Web Tool', isCorrect: false },
        ],
      },
      {
        content:
          'Which HTTP header is used to prevent the browser from rendering a page in a <frame>?',
        category: 'OWASP',
        pointValue: 20,
        options: [
          { content: 'X-Frame-Options', isCorrect: true },
          { content: 'Content-Security-Policy', isCorrect: false },
          { content: 'Strict-Transport-Security', isCorrect: false },
          { content: 'X-XSS-Protection', isCorrect: false },
        ],
      },
      {
        content: 'What is "CSRF"?',
        category: 'OWASP',
        pointValue: 15,
        options: [
          { content: 'Cross-Site Request Forgery', isCorrect: true },
          { content: 'Client-Side Runtime Framework', isCorrect: false },
          { content: 'Common Security Risk Factor', isCorrect: false },
          { content: 'Compressed Secure Resource Format', isCorrect: false },
        ],
      },
      {
        content: 'What is the main benefit of HTTPS over HTTP?',
        category: 'OWASP',
        pointValue: 5,
        options: [
          { content: 'Encryption of data in transit', isCorrect: true },
          { content: 'Faster loading speeds', isCorrect: false },
          { content: 'Support for larger files', isCorrect: false },
          { content: 'Automatic SEO optimization', isCorrect: false },
        ],
      },
      {
        content: 'What is a "Brute Force" attack?',
        category: 'OWASP',
        pointValue: 10,
        options: [
          {
            content:
              'Trying every possible password combination until one works',
            isCorrect: true,
          },
          {
            content: 'Crashing the server with too much traffic',
            isCorrect: false,
          },
          { content: 'Stealing physical hardware', isCorrect: false },
          {
            content: 'Using social engineering to get a password',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'What is "Least Privilege" principle?',
        category: 'OWASP',
        pointValue: 15,
        options: [
          {
            content:
              'Giving users only the minimum access needed for their job',
            isCorrect: true,
          },
          {
            content: 'Hiring fewer developers to save money',
            isCorrect: false,
          },
          { content: 'Using the cheapest hosting provider', isCorrect: false },
          {
            content: 'Writing code with as few characters as possible',
            isCorrect: false,
          },
        ],
      },
      {
        content:
          'Which algorithm is currently considered secure for password hashing?',
        category: 'Encryption',
        pointValue: 20,
        options: [
          { content: 'Argon2 or bcrypt', isCorrect: true },
          { content: 'MD5', isCorrect: false },
          { content: 'SHA-1', isCorrect: false },
          { content: 'Base64', isCorrect: false },
        ],
      },
      {
        content: 'What is "Rate Limiting" used for?',
        category: 'OWASP',
        pointValue: 15,
        options: [
          {
            content:
              'Preventing abuse by limiting the number of requests a user can make',
            isCorrect: true,
          },
          { content: 'Charging users based on their usage', isCorrect: false },
          { content: 'Optimizing database queries', isCorrect: false },
          {
            content: 'Restricting access to certain geographical areas',
            isCorrect: false,
          },
        ],
      },
      {
        content: 'What is a "Honey Pot" in cyber security?',
        category: 'OWASP',
        pointValue: 20,
        options: [
          {
            content: 'A decoy system used to lure and study attackers',
            isCorrect: true,
          },
          { content: 'A very secure database', isCorrect: false },
          { content: 'A password manager', isCorrect: false },
          { content: 'A type of computer virus', isCorrect: false },
        ],
      },
    ],
  },
];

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

  console.log('Clearing existing quizzes and related data...');

  await db.delete(schema.quizzes);

  console.log(`Starting seeding process for ${seedData.length} quizzes...`);

  for (const quizEntry of seedData) {
    console.log(`Seeding quiz: "${quizEntry.title}"`);

    const [quiz] = await db
      .insert(schema.quizzes)
      .values({
        title: quizEntry.title,
        description: quizEntry.description,
        duration: quizEntry.duration,
      })
      .returning();

    for (const questionEntry of quizEntry.questions) {
      const [question] = await db
        .insert(schema.questions)
        .values({
          quizId: quiz.id,
          content: questionEntry.content,
          category: questionEntry.category,
          pointValue: questionEntry.pointValue,
        })
        .returning();

      await db.insert(schema.options).values(
        questionEntry.options.map((opt) => ({
          questionId: question.id,
          content: opt.content,
          isCorrect: opt.isCorrect,
        })),
      );
    }
  }

  console.log('Seeding completed successfully!');
  await pool.end();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
