/**
 * Frontend Application Configuration
 */
export const CONFIG = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000",
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  UNAUTHORIZED: 401,
} as const;

export * from "./query-keys";
