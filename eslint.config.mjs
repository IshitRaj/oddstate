import javascript from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "**/.next/",
    "**/out/",
    "**/dist/",
    "**/coverage/",
    "**/next-env.d.ts",
    "artifacts/",
    ".wrangler/",
  ]),
  javascript.configs.recommended,
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ["apps/web/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    extends: [
      nextPlugin.configs["core-web-vitals"],
      reactHooks.configs.flat.recommended,
    ],
    settings: {
      next: {
        rootDir: "apps/web/",
      },
    },
  },
  prettier,
  {
    rules: { curly: ["error", "all"] },
  },
]);
