// Trial run: the token rules read every string literal, not only class sites.
import base from "../eslint.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-raw-colors": ["error", { scanAllStrings: true, allow: [], deny: ["*-white", "*-black"] }],
      "shadcn/no-arbitrary-values": ["error", { scanAllStrings: true }],
    },
  },
];
