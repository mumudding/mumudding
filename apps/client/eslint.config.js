import { existsSync, readdirSync } from "node:fs";

import reactConfig from "@mumudding/eslint-config/react";

const restrict = (files, patterns) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns }] },
});

const APP_SHELL = [
  "@/pages",
  "@/routers",
  "@/routers/**",
  "@/layouts",
  "@/layouts/**",
  "@/apps",
  "@/apps/**",
];

// 페이지 폴더마다 "다른 페이지 import 금지" 규칙을 만든다. src/pages가 아직 없으면 규칙 없이 지나간다.
const PAGES_DIR = new URL("./src/pages", import.meta.url);
const PAGES = existsSync(PAGES_DIR)
  ? readdirSync(PAGES_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

export default [
  ...reactConfig,
  restrict(
    ["src/shared/utils/**/*.{ts,tsx}", "src/shared/types/**/*.{ts,tsx}"],
    [
      {
        group: [
          ...APP_SHELL,
          "@/shared/components",
          "@/shared/components/**",
          "@/shared/apis",
          "@/shared/apis/**",
          "react",
          "react-dom",
        ],
        message:
          "shared/utils·shared/types는 순수 코드예요. 페이지·공통 컴포넌트·React·데이터 계층을 import하지 마세요.",
      },
    ],
  ),
  restrict(
    ["src/shared/components/**/*.{ts,tsx}"],
    [
      {
        group: [
          ...APP_SHELL,
          "@/shared/apis",
          "@/shared/apis/**",
          "@tanstack/react-query",
          "react-router-dom",
        ],
        message:
          "공통 컴포넌트는 보여주기만 해요. 페이지·라우터·데이터 패칭을 import하지 마세요(값과 콜백을 props로 받아요).",
      },
    ],
  ),
  ...PAGES.map((page) =>
    restrict(
      [`src/pages/${page}/**/*.{ts,tsx}`],
      [
        {
          group: ["@/pages/**", `!@/pages/${page}/**`],
          message:
            "페이지는 다른 페이지를 import하지 않아요. 여러 페이지에서 쓰면 shared로 옮겨요.",
        },
      ],
    ),
  ),
];
