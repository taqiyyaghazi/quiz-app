---
trigger: always_on
---

# 🎨 Panduan Gaya Kode (Code Style Guide) - QuizApp

Dokumen ini mendefinisikan standar pengodean, arsitektur, dan praktik terbaik yang saat ini diterapkan di seluruh monorepo **QuizApp**. Semua agen AI dan pengembang harus mematuhi aturan ini secara konsisten.

---

## 🏗️ 1. Struktur Monorepo & Standardisasi Bersama

- **Manajemen Workspace**: Repositori ini dikelola menggunakan **Turborepo** dan **pnpm workspaces**. Sub-proyek dibagi menjadi dua aplikasi utama:
  - [apps/backend](file:///d:/code/quiz-app/apps/backend): Aplikasi NestJS API.
  - [apps/frontend](file:///d:/code/quiz-app/apps/frontend): Aplikasi React (Vite + Tailwind CSS v4) single-page.
- **Sentralisasi Konfigurasi**: Standar kualitas kode dibagikan secara terpusat melalui paket internal di folder `packages/`:
  - [@repo/eslint-config](file:///d:/code/quiz-app/packages/eslint-config): Pengaturan ESLint bersama (`base.js`, `nest.js`, `react-internal.js`).
  - [@repo/typescript-config](file:///d:/code/quiz-app/packages/typescript-config): Konfigurasi TypeScript dasar (`base.json`, `nestjs.json`, `vite.json`, `react-library.json`).
- **Kualitas Kode & Penamaan**: Prioritaskan penamaan variabel, fungsi, dan kelas yang jelas dan deskriptif untuk meminimalkan penggunaan komentar. Kode harus bersifat *self-documenting* di mana logika dapat dipahami langsung dari namanya.
- **Konfigurasi Global & Bersama**: Aturan linting dan pemformatan dijalankan secara monorepo menggunakan perintah di root:
  - `pnpm lint`: Menjalankan eslint untuk memeriksa dan memperbaiki otomatis masalah penulisan.
  - `pnpm format`: Memformat seluruh file TypeScript, CSS, dan Markdown menggunakan **Prettier**.
  - `pnpm check-types`: Memvalidasi tipe TypeScript di seluruh repositori secara komprehensif.

---

## 🛡️ 2. Standar Pengembangan Backend (NestJS)

### A. Keamanan & Bootstrapping Terpadu

- **Modular Bootstrapping**: Proses inisialisasi aplikasi harus dimodularisasi menggunakan fungsi pembantu [configureApp(app: INestApplication)](file:///d:/code/quiz-app/apps/backend/src/app.ts) di [app.ts](file:///d:/code/quiz-app/apps/backend/src/app.ts). Hal ini menjamin bahwa konfigurasi aplikasi yang sama (seperti global filters, validation pipes, cookie-parser, dan helmet) dipakai secara konsisten baik di `main.ts` maupun di test suite End-to-End (E2E) tanpa duplikasi kode.
- **Middleware Keamanan**: Selalu gunakan `helmet()` untuk proteksi HTTP headers dan aktifkan CORS dengan parsing dinamis (mendukung multi-origin terpisah koma) serta flag `credentials: true`.

### B. Standardisasi DTO & Validasi

- **Assertion Properti Ketat**: Gunakan operator definite assignment assertion (`!`) pada properti DTO (misalnya `email!: string`) untuk mengakomodasi pemeriksaan properti ketat dari TypeScript compiler tanpa menimbulkan error inisialisasi constructor.
- **Dukungan Swagger Terintegrasi**: Setiap properti di dalam DTO wajib dihias dengan `@ApiProperty()` yang menyertakan atribut `example` dan `description`. Endpoint Controller juga wajib menggunakan `@ApiOperation()`, `@ApiOkResponse()`, `@ApiCreatedResponse()`, `@ApiBadRequestResponse()`, dll., guna menghasilkan spesifikasi OpenAPI (`/api/docs`) yang informatif dan interaktif (hanya aktif di lingkungan non-produksi).
- **Auto-Transformasi Validasi**: Validasi input global wajib menggunakan `ValidationPipe` dengan konfigurasi `{ transform: true, whitelist: true }` untuk memastikan transformasi kelas instans DTO otomatis serta menyaring properti berbahaya yang tidak masuk whitelist.

### C. Konsistensi Penulisan Kode & Format Error

- **Pengetikan Kuat (Strongly Typed)**: Hindari penggunaan tipe `any`. Semua metode controller dan service harus mendefinisikan tipe kembaliannya secara eksplisit dengan Promise (contoh: `Promise<void>`, `Promise<UserProfileDto>`).
- **Ekstensi Request Aman**: Untuk route yang dilindungi AuthGuard, buat antarmuka Request kustom yang diwariskan secara aman (misalnya `AuthenticatedRequest extends Request` di [auth.controller.ts](file:///d:/code/quiz-app/apps/backend/src/auth/auth.controller.ts)) dengan mendefinisikan struktur objek `user` secara konkret.
- **Sentralisasi Konstanta**: Nilai statis seperti nama cookie, opsi enkripsi, opsi CORS, dan durasi JWT harus dikelompokkan ke dalam objek konstanta terpusat (seperti `authConstants` di [constants.ts](file:///d:/code/quiz-app/apps/backend/src/auth/constants.ts)). Hindari penggunaan _magic strings_.
- **Standardisasi Format Error**: Gunakan [GlobalExceptionFilter](file:///d:/code/quiz-app/apps/backend/src/common/filters/global-exception.filter.ts) untuk menangkap semua pengecualian. Format respons kesalahan harus berupa JSON seragam dengan kode kesalahan berbasis string berformat **UPPER_SNAKE_CASE** (contoh: `{ code: 'VALIDATION_ERROR' }` atau `{ code: 'EMAIL_ALREADY_REGISTERED' }`).

---

## 🎨 3. Standar Pengembangan Frontend (React & React Query)

### A. Arsitektur Berbasis Fitur (Feature-Driven Architecture)

- **Batasan Fitur Terisolasi**: Struktur kode front-end harus modular dan dikelompokkan per domain fungsional (contoh: [apps/frontend/src/features/auth](file:///d:/code/quiz-app/apps/frontend/src/features/auth)). Simpan komponen, custom hooks, file API fetching (`auth-api.ts`), tipe data (`auth-types.ts`), dan sub-elemen terkait secara lokal di dalam folder fitur tersebut. Hindari menaruh utilitas atau tipe spesifik di level global.
- **Sufiks Nama File Komponen**: Untuk memudahkan identifikasi struktur file di dalam direktori, komponen fungsional yang merepresentasikan entitas spesifik wajib menggunakan sufiks nama file `*-component.tsx` (contoh: `register-form-component.tsx`, `navbar-component.tsx`).
- **Path Alias**: Gunakan alias `@/` untuk mengimpor file dari akar direktori frontend (contoh: `@/config`, `@/lib/api-client`, `@/components`).
- **Dekosposisi Komponen**: Jika kode sebuah komponen menjadi terlalu panjang atau kompleks (misal > 200 baris), bagi komponen tersebut menjadi beberapa sub-komponen yang lebih kecil di dalam folder fitur yang sama untuk menjaga keterbacaan dan kemudahan pengujian.

### B. Validasi Form & Sinkronisasi Tipe

- **Zod & React Hook Form**: Validasi input form di sisi klien harus didefinisikan menggunakan skema **Zod** (contoh: `registerSchema` di [auth-types.ts](file:///d:/code/quiz-app/apps/frontend/src/features/auth/types/auth-types.ts)). Sinkronisasi tipe form wajib menggunakan inferensi langsung dari skema tersebut via `z.infer<typeof schema>` (contoh: `export type RegisterValues = z.infer<typeof registerSchema>`) untuk menjamin satu sumber kebenaran (single source of truth).

### C. Standardisasi Caching & API Client

- **Sentralisasi Query Keys**: Semua TanStack React Query keys wajib dideklarasikan secara terpusat di [query-keys.ts](file:///d:/code/quiz-app/apps/frontend/src/config/query-keys.ts) menggunakan objek read-only (`as const`) yang menyertakan fungsi pembantu untuk memastikan tidak adanya duplikasi atau kesalahan ketik (typos) di seluruh aplikasi.
- **Wrapper API apiClient**: Hindari pemanggilan `fetch` secara langsung di komponen atau hook. Gunakan fungsi wrapper terpadu `apiClient<T>` di [api-client.ts](file:///d:/code/quiz-app/apps/frontend/src/lib/api-client.ts) untuk mengotomatiskan:
  - Header `Content-Type: application/json`.
  - Penanganan credentials (`credentials: "include"`) untuk mengirimkan auth cookie secara aman.
  - Parsing teks kosong atau parser JSON otomatis.
  - Standardisasi lemparan error respons backend.
- **Optimasi React Query**: Custom hooks yang membungkus query autentikasi harus mengonfigurasi `staleTime` dan `gcTime` secara sadar (misalnya 5/10 menit) serta mematikan re-fetch retries pada kegagalan auth (`retry: false`) untuk menghindari spamming request 401 ke server backend (contoh: [use-auth.ts](file:///d:/code/quiz-app/apps/frontend/src/features/auth/hooks/use-auth.ts)).

---

## 🛢️ 4. Standar Basis Data & Migrasi (Drizzle ORM)

- **Deklaratif Skema**: Skema tabel PostgreSQL harus didefinisikan secara deklaratif dan berorientasi tipe yang ketat di folder [apps/backend/src/database/schema.ts](file:///d:/code/quiz-app/apps/backend/src/database/schema.ts) menggunakan pembantu core Drizzle (`pgTable`, `uuid`, `varchar`, dll).
- **Optimasi Kueri Seleksi (Select Optimization)**: Saat melakukan kueri database menggunakan Drizzle ORM, hindari penggunaan `.select()` kosong (yang mengambil semua kolom tabel/`*` secara default) kecuali memang seluruh kolom diperlukan. Selalu spesifikasikan objek field secara eksplisit (contoh: `.select({ id: schema.quizzes.id })`) untuk mengambil kolom yang benar-benar digunakan saja guna mengoptimalkan efisiensi memori dan performa query database.
- **Prosedur Migrasi**: Selalu terapkan skema ke kontainer PostgreSQL lokal menggunakan `pnpm db:push` saat tahap pengembangan. Untuk perubahan skema skala produksi, lakukan auto-generate file migrasi SQL menggunakan `pnpm db:generate` dan jalankan migrasi via `pnpm db:migrate`.
