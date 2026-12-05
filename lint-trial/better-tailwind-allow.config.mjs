// Trial run: better-tailwindcss with one arbitrary value exempted by a negative lookahead.
import base from "./better-tailwind.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "better-tailwindcss/no-restricted-classes": [
        "error",
        {
          restrict: [
            {
              pattern: "^(?!w-\\[37rem\\]$).*\\[([^\\[\\]]*?)\\](?!:)",
              message: "Arbitrary value: use a token from src/styles/tokens.css.",
            },
          ],
        },
      ],
    },
  },
];
