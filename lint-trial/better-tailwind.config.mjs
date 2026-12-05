// Trial run: eslint-plugin-better-tailwindcss alone on the same fixtures.
import betterTailwind from "eslint-plugin-better-tailwindcss";
import nextTs from "eslint-config-next/typescript";

const entryPoint = process.env.TW_ENTRY ?? "src/styles/tokens.css";

export default [
  // Reuse Next's TypeScript parser setup, without its rules.
  ...nextTs.map(({ rules, ...config }) => config),
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "better-tailwindcss": betterTailwind },
    settings: { "better-tailwindcss": { entryPoint } },
    rules: {
      "better-tailwindcss/no-unknown-classes": "error",
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-restricted-classes": [
        "error",
        {
          restrict: [
            {
              pattern: "\\[([^\\[\\]]*?)\\](?!:)",
              message: "Arbitrary value: use a token from src/styles/tokens.css.",
            },
          ],
        },
      ],
    },
  },
];
