export const QUERY_KEYS = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  quizzes: {
    list: () => ["quizzes", "list"] as const,
  },
} as const;

export type QueryKeys = typeof QUERY_KEYS;
