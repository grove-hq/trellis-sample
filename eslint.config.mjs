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
// Vitest's test files, and the only files the token rules skip.
const testFiles = "**/*.{test,spec}.{js,mjs,cjs,jsx,ts,mts,cts,tsx}";
const source = globSync("src/**/*.{js,jsx,ts,tsx}", { cwd: import.meta.dirname })
  .filter((file) => !/\.(test|spec)\.[cm]?[jt]sx?$/.test(file))
  .map((file) => readFileSync(`${import.meta.dirname}/${file}`, "utf8"))
  .join("\n");
for (const entry of exceptions) {
  if (!entry.class?.trim() || !entry.why?.trim()) throw new Error(`token-exceptions.json: every entry needs a "class" and a "why": ${JSON.stringify(entry)}`);
  if (!source.includes(entry.class)) throw new Error(`token-exceptions.json: "${entry.class}" is used nowhere in src/. Remove the entry.`);
}
const allow = exceptions.map((entry) => entry.class);

const tokenPath = "Use a token class; a new token goes in src/styles/tokens.css, which its owner signs.";
// Components: an element with a look of its own comes from src/components/ui, which design signs.
const componentSyntax = [
  {
    selector: "JSXOpeningElement[name.name=/^(button|textarea|select|dialog)$/]",
    message: "Use the component from src/components/ui (Button, Textarea, Dialog). A new component goes in that folder, which its owner signs.",
  },
  {
    // A hidden input has no look.
    selector: "JSXOpeningElement[name.name='input']:not(:has(JSXAttribute[name.name='type'][value.value='hidden']))",
    message: "Use the component from src/components/ui (Input, Checkbox, Swatch). A new component goes in that folder, which its owner signs.",
  },
];
const importSources = ["ImportDeclaration", "ImportExpression", "ExportAllDeclaration", "ExportNamedDeclaration"].map((type) => `${type} > Literal.source`);

const tokenSyntax = [
  {
    selector: ":matches(JSXAttribute[name.name=/^(dangerouslySetInnerHTML|srcDoc)$/], Property[key.name=/^(dangerouslySetInnerHTML|srcDoc)$/])",
    message: `Markup written as a string escapes the token rules; render it as JSX. ${tokenPath}`,
  },
  {
    selector: "JSXOpeningElement[name.name='link'] JSXAttribute[name.name='rel'] :matches(Literal[value=/stylesheet/i], TemplateElement[value.raw=/stylesheet/i])",
    message: `src/styles/tokens.css is the only stylesheet. ${tokenPath}`,
  },
  ...importSources.flatMap((source) => [
    { selector: `${source}[value=/\\.(css|scss|sass|less|pcss|styl)$/i]:not([value='@/styles/tokens.css'])`, message: `src/styles/tokens.css is the only stylesheet. ${tokenPath}` },
    { selector: `${source}[value=/^tailwindcss(\\/|$)/]`, message: `Tailwind's default palette is switched off. ${tokenPath}` },
    { selector: `${source}[value=/\\.(test|spec)(\\.|$)/]`, message: "Test files skip the token rules, so app code may not import one." },
  ]),
  {
    selector: "ImportDeclaration[specifiers.length=0]:not([source.value='@/styles/tokens.css'])",
    message: `A bare import can load a package's stylesheet, and src/styles/tokens.css is the only one. ${tokenPath}`,
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    // eslint-config-next also ignores out/ and build/, but this app writes neither, so code there is linted.
    "!out/**",
    "!build/**",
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

  // UI tokens: every color comes from src/styles/tokens.css, and measurements stay on Tailwind's scale.
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}"],
    // Tests hold class names as data, such as a stored color the app must refuse.
    ignores: [testFiles],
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
      "no-restricted-syntax": [
        "error",
        ...componentSyntax,
        ...tokenSyntax,
      ],
    },
  },
  // The components themselves are built from the raw elements.
  {
    files: ["src/components/ui/**"],
    rules: { "no-restricted-syntax": ["error", ...tokenSyntax] },
  },
  // UI tokens: src/styles/tokens.css is the only stylesheet.
  {
    // In any case, since a browser loads brand.CSS as readily as brand.css.
    files: ["css", "scss", "sass", "less", "pcss"].map((ext) => `**/*.${ext.replace(/[a-z]/g, (c) => `[${c}${c.toUpperCase()}]`)}`),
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
