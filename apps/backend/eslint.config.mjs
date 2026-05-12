import { defineConfig } from "eslint/config";
import { nestConfig } from "@repo/eslint-config/nest";

/** @type {import("eslint").Linter.Config[]} */
export default defineConfig([
  ...nestConfig,
  {
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
]);
