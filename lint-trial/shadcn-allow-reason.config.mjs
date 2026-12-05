// Trial run: can an allow entry carry a reason?
import base from "../eslint.config.mjs";

export default [
  ...base,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "shadcn/no-arbitrary-values": ["error", { allow: [{ class: "w-[37rem]", why: "Marketing hero width." }] }],
    },
  },
];
