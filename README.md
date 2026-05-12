# 🧠 QuizApp Full-Stack Monorepo

Welcome to the **QuizApp** monorepo—a highly scalable, modern full-stack web application designed for creating, taking, and managing interactive quizzes. This repository is built as a high-performance **Turborepo** monorepo powered by **pnpm workspaces**, ensuring blazing fast build times, remote/local caching, and optimal dependency sharing across the backend and frontend.

---

## 🚀 Technology Stack

The project relies on a robust, state-of-the-art tech stack divided across three main domains:

| Layer                | Technologies Used                                                                      | Key Features                                                                             |
| :------------------- | :------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| **Monorepo Engine**  | **Turborepo**, **pnpm Workspaces**                                                     | Parallel task execution, dependency-graph pruning, local/remote build caching.           |
| **Frontend**         | **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS (v3)**, **Radix UI / Shadcn** | Component encapsulation, feature-based routing, minimalist & responsive design.          |
| **State Management** | **TanStack React Query (v5)**, **React Hook Form**, **Zod**                            | Declarative data fetching, schema-based client validation, centralized Query Keys.       |
| **Backend**          | **NestJS (v11)**, **Express**, **TypeScript**                                          | Structured controller/service architecture, guards, pipes, global validation.            |
| **Database & ORM**   | **Drizzle ORM**, **PostgreSQL (v18)**, **Docker Compose**                              | Fully type-safe database queries, auto-generated migrations, and quick containerization. |
| **Security & Auth**  | **JWT (JSON Web Tokens)**, **HTTP-Only Cookies**, **Bcrypt**                           | Encrypted JWT token stored securely in cookie, CSRF/XSS resistant authentication.        |

---

## 🗺️ System Architecture & Data Flow

Below is a detailed layout of how the client application interacts with the backend service and the PostgreSQL database container.

```mermaid
graph TD
    subgraph Client [apps/frontend - React & Vite]
        UI["React UI (Shadcn + Tailwind)"]
        RQ["TanStack React Query (fetching/mutations)"]
        RHF["React Hook Form + Zod (forms & validation)"]
        PR["ProtectedRoute Component"]
    end

    subgraph Server [apps/backend - NestJS API]
        AC["AuthController (endpoints: register, login, logout, me)"]
        AS["AuthService (bcrypt hashing, JWT generation)"]
        JG["JwtAuthGuard (cookie extractor)"]
        DR["Drizzle Client (type-safe queries)"]
    end

    subgraph Database [Docker Container]
        PG[("PostgreSQL Database (Port 5432)")]
    end

    %% User Interaction Flow
    UI -->|Submit Form| RHF
    RHF -->|Triggers| RQ
    RQ -->|HTTP Request / Cookie Auth| AC
    AC -->|Validate Token / Extract Sub| JG
    JG -->|Auth Context| AS
    AS -->|Database Queries| DR
    DR -->|TCP Connection| PG
```

---

## 📂 Repository Layout

The workspace is organized into **apps** (deployable services) and **packages** (shared development standards):

```bash
quiz-app/
├── apps/
│   ├── backend/               # NestJS server application
│   │   ├── src/
│   │   │   ├── auth/          # Auth controllers, services, guards, and DTOs
│   │   │   ├── config/        # Environment configurations
│   │   │   ├── database/      # Drizzle schema definitions and connection provider
│   │   │   └── main.ts        # Server entrypoint (CORS, Cookie Parser, validation)
│   │   ├── drizzle/           # Automatically generated Drizzle migrations
│   │   ├── .env.example       # Backend-specific environment variables
│   │   └── package.json
│   └── frontend/              # React single page application
│       ├── src/
│       │   ├── components/    # Reusable layouts, UI buttons, forms, navbars
│       │   ├── config/        # Centralized configurations (e.g. Query Keys)
│       │   ├── features/      # Feature-specific code (auth hooks, components)
│       │   ├── hooks/         # Custom React hooks (e.g. use-toast)
│       │   ├── pages/         # Page containers (Login, Register, Dashboard)
│       │   └── app-component.tsx # Router and route protection layout
│       ├── .env.example       # Frontend-specific environment variables
│       └── package.json
├── packages/                  # Shared configurations
│   ├── eslint-config/         # Standardized ESLint and formatting standards
│   └── typescript-config/     # Base tsconfigs inherited by backend/frontend
├── docker-compose.yml         # Dev database service definition
├── package.json               # Root scripts and global workspace settings
└── turbo.json                 # Turborepo task orchestrations & caching definitions
```

---

## 🔒 Authentication Flow & Security

Authentication is implemented using secure, production-ready standards:

1. **Registration**: User registers. The backend hashes passwords using `bcrypt` (10 rounds) before inserting them into PostgreSQL.
2. **Login**: User logs in. Upon verification, NestJS generates a JSON Web Token (JWT) with the user's `id` and `email` as payload.
3. **HTTP-Only Cookies**: Rather than saving sensitive JWTs in local storage (susceptible to XSS), the token is set as an HTTP-only, secure-configured cookie under the name `access_token` with an expiration time of 1 hour.
4. **Guards**: The backend parses incoming cookies on protected routes (like `/auth/me`) using the custom `JwtAuthGuard`.
5. **Route Protection**: The frontend utilizes a nested `<ProtectedRoute />` routing wrapper which attempts to fetch the authenticated user profile. If absent or invalid, the route automatically redirects the user to `/` (Login Page).

---

## 📡 API Endpoints (Backend Reference)

All backend endpoints are structured under the prefix `/auth`.

### 1. Register User

- **Endpoint**: `POST /auth/register`
- **Request Body** (`RegisterDto`):
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Expected Response**: `201 Created`
  - Body: _None_
- **Error States**:
  - `400 Bad Request` — Field validation failed or email already registered:
    ```json
    {
      "statusCode": 400,
      "message": "Email is already registered",
      "error": "Bad Request",
      "code": "EMAIL_ALREADY_REGISTERED"
    }
    ```

### 2. Login User

- **Endpoint**: `POST /auth/login`
- **Request Body** (`LoginDto`):
  ```json
  {
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Expected Response**: `200 OK`
  - Body: _None_ (Sets Cookie header `access_token=<JWT>; HttpOnly; Max-Age=3600`)
- **Error States**:
  - `400 Bad Request` — Invalid credentials or schema validation failure:
    ```json
    {
      "statusCode": 400,
      "message": "Email or password incorrect",
      "error": "Bad Request",
      "code": "INVALID_CREDENTIALS"
    }
    ```

### 3. Logout User

- **Endpoint**: `POST /auth/logout`
- **Request Body**: _None_
- **Expected Response**: `200 OK`
  - Body: _None_ (Clears the cookie `access_token`)

### 4. Current Profile (Protected)

- **Endpoint**: `GET /auth/me`
- **Headers/Cookies**: Must contain a valid cookie `access_token`
- **Expected Response**: `200 OK`
  - Body:
    ```json
    {
      "id": "7ac15bc2-99bd-4bc2-892f-c5b8df479b12",
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
    ```
- **Error States**:
  - `401 Unauthorized` — Cookie missing or JWT expired.

---

## 🛠️ Getting Started & Local Development

Follow this step-by-step setup to launch the full monorepo environment on your machine.

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [pnpm](https://pnpm.io/) package manager (v9.x.x recommended)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local database)

---

### Step 1: Install Dependencies

At the root of the workspace, run:

```bash
pnpm install
```

---

### Step 2: Configure Environment Variables

You need to set up environment configurations across the workspaces. Check the respective `.env.example` templates for reference:

1. **Root DB Config**: Create `.env` at the project root for Docker Compose:

   ```env
   POSTGRES_USER=admin
   POSTGRES_PASSWORD=password
   POSTGRES_DB=quiz_db
   POSTGRES_PORT=5432
   ```

2. **Backend Config**: Create `apps/backend/.env`:

   ```env
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   DATABASE_URL=postgresql://admin:password@localhost:5432/quiz_db
   ACCESS_TOKEN_KEY=any_extremely_long_jwt_secret_signing_key_here
   JWT_EXPIRES_IN=1h
   ```

3. **Frontend Config**: Create `apps/frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:3000
   ```

---

### Step 3: Run Database Service

Spin up the local PostgreSQL container:

```bash
docker compose up -d
```

_To stop the database, run: `docker compose down`_

---

### Step 4: Push Database Schema (Migrations)

Apply the Drizzle schemas (defined in `apps/backend/src/database/schema.ts`) to your local database container using:

```bash
pnpm db:push
```

_Note: If you want to visually inspect or modify the database tables, open the Drizzle UI with `pnpm db:studio`._

---

### Step 5: Start Local Development Services

Launch the Turborepo development pipeline, which starts both backend (NestJS) and frontend (Vite/React) concurrently with automatic file-watching:

```bash
pnpm dev
```

- **Frontend** is served on: `http://localhost:5173`
- **Backend API** is served on: `http://localhost:3000`

---

## 🏗️ Building and Production Maintenance

### Compile Applications

To compile and build all applications and shared configurations inside the monorepo:

```bash
pnpm build
```

Turborepo leverages caching to bypass compilation steps for packages that have not been modified since the previous build.

### Linting & Formatting Code

To ensure strict adherence to project patterns and find errors before commit:

```bash
# Run linting tasks concurrently
pnpm lint

# Format markdown, typescript, and styling code across the repository
pnpm format
```

### Type Checking

To run the TypeScript compiler on all packages in structural verification mode:

```bash
pnpm check-types
```

---

## 🎨 Best Practices & UI Philosophy

1. **Design Theme**: The frontend leverages a custom sleek palette using deep neutral states (`slate-50` to `slate-900`) combined with vivid interactive micro-animations, clear toasts for both successes and error contexts, and a crisp minimalist navbar.
2. **Feature Structure**: Code in the frontend is modularized into feature boundaries. Rather than having a globally bloated utilities list, elements directly related to user signups and logins reside within `apps/frontend/src/features/auth`.
3. **Strict File Naming**: All files follow clean, semantic names corresponding directly to their module. Components utilize `*-component.tsx` suffix rules (e.g. `register-form-component.tsx`, `navbar-component.tsx`) to guarantee immediately recognizable structural directories.
4. **Declarative State Hooks**: Shared keys used in caching and invalidations are centralized under `apps/frontend/src/config/query-keys.ts` so developers avoid manual string typos.
