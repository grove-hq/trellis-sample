// Trial run: the main config plus one allowed arbitrary value and one unused allow entry,
// and white/black made reportable without exempting the rest of the palette.
import base from "../eslint.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-arbitrary-values": ["error", { allow: ["w-[37rem]", "h-[1px]"] }],
      "shadcn/no-raw-colors": ["error", { allow: [], deny: ["*-white", "*-black"] }],
    },
  },
];
