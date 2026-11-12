import reactConfig from "@mumudding/eslint-config/react";

export default [
  { ignores: ["storybook-static/**"] },
  ...reactConfig,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@mumudding/client",
                "@mumudding/client/**",
                "@mumudding/admin",
                "@mumudding/admin/**",
                "@/**",
                "**/apps/**",
                "react-router",
                "react-router-dom",
                "@tanstack/react-query",
              ],
              message:
                "디자인 시스템은 앱·라우터·데이터 계층을 모르는 부품이에요. 링크가 필요하면 asChild로 소비자의 요소를 받아요.",
            },
          ],
        },
      ],
    },
  },
];
