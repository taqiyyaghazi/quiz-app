export const configConstants = {
  frontendUrl: {
    key: 'FRONTEND_URL',
    default: 'http://localhost:5173',
  },
  port: {
    key: 'PORT',
    default: 3000,
  },
  geminiApiKey: {
    key: 'GEMINI_API_KEY',
  },
  databaseUrl: {
    key: 'DATABASE_URL',
  },
  nodeEnv: {
    key: 'NODE_ENV',
  },
} as const;
