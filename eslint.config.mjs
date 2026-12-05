import { globSync, readFileSync } from "node:fs";
import css from "@eslint/css";
import { confineImport } from "@grovehq/trellis/eslint";
import { plugin as shadcn } from "@shadcn/lint";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { tailwind4 } from "tailwind-csstree";

// UI tokens: the named exceptions to "tokens only". Each needs a reason and must still be used.
const exceptions = JSON.parse(readFileSync(`${import.meta.dirname}/src/styles/token-exceptions.json`, "utf8"));
const source = globSync("src/**/*.{js,jsx,ts,tsx}", { cwd: import.meta.dirname })
  .filter((file) => !file.includes(".test."))
  .map((file) => readFileSync(`${import.meta.dirname}/${file}`, "utf8"))
  .join("\n");
for (const entry of exceptions) {
  if (!entry.class?.trim() || !entry.why?.trim()) throw new Error(`token-exceptions.json: every entry needs a "class" and a "why": ${JSON.stringify(entry)}`);
  if (!source.includes(entry.class)) throw new Error(`token-exceptions.json: "${entry.class}" is used nowhere in src/. Remove the entry.`);
}
const allow = exceptions.map((entry) => entry.class);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The Trellis framework, copied from grove-hq/trellis. It has its own tests.
    "scripts/trellis/**",
    ".claude/hooks/**",
  ]),

  // Tenant isolation: only the tenant-scoped client may open the database.
  confineImport(
    [
      {
        package: "node:sqlite",
        allowlist: "/src/db/tenant-db.ts",
        message: "Reach the database through dbFor() in src/db/tenant-db.ts, which scopes every query to the caller's organisation.",
      },
    ],
    { files: ["**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}"], root: import.meta.dirname },
  ),

  // UI tokens: every color and every measurement comes from src/styles/tokens.css.
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}"],
    // Tests hold class names as data, such as a stored color the app must refuse.
    ignores: ["**/*.test.*"],
    plugins: { shadcn },
    settings: {
      shadcn: {
        note: "To add a token, propose it in src/styles/tokens.css; for an exception, add an entry with a reason to src/styles/token-exceptions.json. Their owner signs either.",
      },
    },
    rules: {
      "shadcn/no-raw-colors": ["error", { scanAllStrings: true, allow }],
      "shadcn/no-arbitrary-values": ["error", { scanAllStrings: true, allow }],
      "shadcn/no-unknown-classes": ["error", { allow }],
      "shadcn/no-inline-styles": "error",
      "shadcn/require-static-classes": "error",
    },
  },
  // UI tokens: src/styles/tokens.css is the only stylesheet.
  {
    files: ["**/*.{css,scss,sass,less,pcss}"],
    ignores: ["src/styles/tokens.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4, tolerant: true },
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "StyleSheet", message: "src/styles/tokens.css is the only stylesheet. Style with its tokens' utility classes; a new token goes in that file, which its owner signs." },
      ],
    },
  },
  // Parsed without tolerance, so a token file Tailwind cannot read fails lint.
  {
    files: ["src/styles/tokens.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4 },
  },

  // Baseline: general escape hatches that the checks above assume are closed.
  // Each entry says what removing it reopens.
  {
    // A `/* eslint <rule>: "off" */` comment turns off any rule above, as `eslint-disable` would.
    linterOptions: { noInlineConfig: true },
    rules: {
      // An import fence reads `import` statements. `require("node:sqlite")` loads
      // the same module without one, so without this rule every fence has a way round.
      "@typescript-eslint/no-require-imports": "error",
    },
  },
]);

export default eslintConfig;
