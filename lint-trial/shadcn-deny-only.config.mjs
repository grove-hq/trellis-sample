// Trial run: no-raw-colors with the docs' white/black example, `deny` and no `allow`.
import base from "../eslint.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-raw-colors": ["error", { deny: ["*-white", "*-black"] }],
    },
  },
];
