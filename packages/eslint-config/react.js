import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

import { baseConfig, browserGlobals, prettierConfig } from "./base.js";

// React·브라우저 규칙은 브라우저에서 실행되는 소스에만 적용한다.
// vite.config.ts 같은 도구 설정 파일은 Node에서 실행되므로 base의 Node 설정만 받는다.
const browserSource = {
  files: ["**/*.{ts,tsx,js,jsx}"],
  ignores: ["**/*.config.{js,ts,mjs,cjs,mts,cts}"],
};

const config = [
  ...baseConfig,
  { ...react.configs.flat.recommended, ...browserSource },
  { ...react.configs.flat["jsx-runtime"], ...browserSource },
  {
    settings: { react: { version: "detect" } },
  },
  {
    ...browserSource,
    languageOptions: {
      globals: browserGlobals,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactRefresh.configs.vite.rules,
      "no-console": "warn",
    },
  },
  prettierConfig,
];

export default config;
