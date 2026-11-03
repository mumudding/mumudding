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
  prettierConfig,
];
