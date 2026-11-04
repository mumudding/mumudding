import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

export const browserGlobals = globals.browser;

export const baseConfig = [
  { ignores: ["dist", "node_modules", "coverage"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-useless-catch": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
  },
  // vite.config.ts, eslint.config.js 등 도구 설정 파일은 어느 패키지에 있든 Node에서 실행된다
  {
    files: ["*.config.{js,ts,mjs,cjs,mts,cts}"],
    languageOptions: {
      globals: globals.node,
    },
  },
];

// 각 설정의 마지막에 두어 prettier와 겹치는 포맷 규칙을 끈다.
// eslint-config-prettier는 curly도 끄지만 "all" 옵션은 prettier와 충돌하지 않으므로 여기서 다시 켠다.
export const prettierConfig = {
  ...eslintConfigPrettier,
  rules: {
    ...eslintConfigPrettier.rules,
    curly: ["error", "all"],
  },
};
