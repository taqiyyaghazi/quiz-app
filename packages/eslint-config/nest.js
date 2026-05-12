import { defineConfig } from "eslint/config";
import { config as baseConfig } from "./base.js";

/**
 * A custom ESLint configuration for NestJS projects.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const nestConfig = defineConfig([
  ...baseConfig,
  {
    languageOptions: {
      globals: {
        node: true,
        jest: true,
      },
    },
    rules: {
      "@typescript-eslint/interface-name-prefix": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
]);
