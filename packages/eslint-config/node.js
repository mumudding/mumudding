import globals from "globals";

import { baseConfig, prettierConfig } from "./base.js";

export const nodeConfig = [
  ...baseConfig,
  {
    files: ["**/*.{ts,js,mts,cts,mjs,cjs}"],
    languageOptions: {
      globals: globals.node,
    },
  },
  // 타입 정보가 필요한 Promise 처리 규칙. tsconfig include 밖의 설정 파일은 기본 프로젝트로 검사한다
  {
    files: ["**/*.{ts,mts,cts}"],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["*.config.ts"],
        },
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      // Express 5는 async 핸들러의 rejection을 next로 넘기므로 인자로 전달하는 async 함수는 허용한다
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { arguments: false } },
      ],
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/return-await": ["error", "in-try-catch"],
      "@typescript-eslint/only-throw-error": "error",
      "@typescript-eslint/prefer-promise-reject-errors": "error",
    },
  },
  prettierConfig,
];
