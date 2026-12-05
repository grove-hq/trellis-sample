// Trial run: shadcn/no-unknown-classes alone, to see what the theme reset does to it.
import base from "../eslint.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-raw-colors": "off",
      "shadcn/no-arbitrary-values": "off",
      "shadcn/no-inline-styles": "off",
      "shadcn/no-restyle": "off",
      "shadcn/require-static-classes": "off",
      "shadcn/no-unknown-classes": "error",
    },
  },
];
