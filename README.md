# 🧠 QuizApp

Welcome to the **QuizApp** monorepo—a modern full-stack web application designed for creating, taking, and managing interactive quizzes with professional performance tracking.

---

## 🎯 Product Thinking

### Who will use this product
- **Learners & Students**: Individuals looking to validate their knowledge in specific subjects through interactive assessments.
- **Recruiters & Organizations**: Professionals who need a reliable platform to assess candidates' technical or soft skills during a hiring process.
- **Self-Assessors**: Anyone who wants to track their learning progress over time with structured history and data-driven insights.

### What problems are you solving?
- **Manual Assessment Overhead**: Automates the scoring and analysis process, providing instant feedback to users.
- **Fragmented Learning Data**: Centralizes quiz attempts and performance metrics, allowing users to see their growth and weak points in one dashboard.
- **Lack of Formal Reporting**: Generates professional PDF reports of quiz results, providing users with shareable evidence of their skills and performance.
- **Accessibility & Experience**: Replaces clunky, legacy assessment tools with a sleek, responsive, and intuitive interface that "just works" on any device.

---

## 🛠️ Technical Documentation

### Why chose the stack
- **NestJS (Backend)**: Chosen for its modular architecture and strong TypeScript support, making the backend highly maintainable and scalable.
- **React + Vite (Frontend)**: Provides a lightning-fast development experience and a highly responsive user interface.
- **Drizzle ORM**: Offers maximum type safety and performance with a "thin" layer over SQL, avoiding the overhead of heavier ORMs while maintaining developer productivity.
- **Tailwind CSS v4**: Enables rapid, consistent UI development with the latest styling capabilities and optimized performance.
- **TanStack React Query**: Simplifies complex state management, caching, and data synchronization between the frontend and backend.
- **Turborepo + pnpm**: Orchestrates the monorepo efficiently, providing parallel task execution and intelligent caching for fast builds.

### Architecture

The QuizApp is built as a highly modular monorepo, ensuring clear separation of concerns and consistent development standards across all sub-projects.

#### Monorepo Structure
- **`apps/backend`**: The core API server built with NestJS, responsible for authentication, quiz logic, scoring, and report generation.
- **`apps/frontend`**: A responsive SPA built with React and Vite, utilizing a Feature-Driven architecture to keep domain logic isolated.
- **`packages/*`**: Shared configurations for ESLint and TypeScript to enforce unified code quality standards.

#### Key Architecture Patterns
- **Feature-Driven Frontend**: Domain logic (Auth, Quizzes, Analytics) is grouped into self-contained features, preventing "spaghetti" dependencies.
- **Strongly Typed DTOs**: Automated validation and transformation of API payloads using `class-validator` and Swagger.
- **Declarative Data Layer**: Using Drizzle ORM to define schemas in TypeScript, serving as a single source of truth for both the database and the application types.
- **Secure Auth Flow**: Implementing HTTP-only cookies for JWT storage to mitigate XSS attacks.

---

### How to run it locally?

#### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/) (v9+)
- [Docker](https://www.docker.com/) (Desktop or Engine - you can also use Docker without Desktop via WSL2 or other alternatives)

#### Step 1: Install Dependencies
```bash
pnpm install
```

#### Step 2: Set Up Environment Variables
Create `.env` files based on the `.env.example` templates in:
- Root directory (for Docker)
- `apps/backend/`
- `apps/frontend/`

#### Step 3: Launch Services
```bash
# Start the database
docker compose up -d

# Push the database schema
pnpm db:push

# Start development servers
pnpm dev
```
- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:3000`

#### Step 4: Run in Production Mode (Local)
To simulate a production environment locally:
```bash
# Build all packages
pnpm build

# Start the built applications
pnpm start
```

---

### 🧪 Running Tests

#### End-to-End (E2E) Tests
E2E tests require a separate testing database to prevent data pollution:

1. **Setup Test Environment**:
   Create a `test.env` file in `apps/backend/` (you can copy `test.env.example`). Ensure the `DATABASE_URL` points to the test database (default: `postgresql://admin:password@localhost:5434/quiz_db_test`).

2. **Start the test database container**:
   ```bash
   docker compose up -d db-test
   ```

3. **Run the E2E test suite**:
   ```bash
   pnpm test:e2e
   ```

---

### Any known limitations, shortcuts taken or tradeoff made?
- **Seed-Driven Content**: Quiz creation is currently handled via database seeds rather than a dedicated admin UI to prioritize the end-user quiz-taking experience.
- **Synchronous PDF Generation**: PDF reports are generated on-demand. While efficient for current loads, a high-traffic production environment might require moving this to a background job queue.
- **Multiple Choice Focus**: The scoring engine is optimized for multiple-choice questions.
- **Cookie-Based Auth**: Used for security (HTTP-only) over LocalStorage, though it requires careful CORS and SameSite configuration for cross-origin deployments.
