// Trial run: does every CSS file, the token file included, parse under the tailwind4 syntax?
import css from "@eslint/css";
import { tailwind4 } from "tailwind-csstree";

export default [
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4 },
    rules: { "css/no-invalid-at-rules": "error", "css/no-invalid-properties": "error" },
  },
];
