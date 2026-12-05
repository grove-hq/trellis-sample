// Trial run: raw values in CSS files other than the token file, via @eslint/css selectors.
import css from "@eslint/css";
import { tailwind4 } from "tailwind-csstree";

const why = " Styling values live in src/styles/tokens.css; use var(--color-*) / var(--spacing) here.";

export default [
  {
    files: ["**/*.css"],
    ignores: ["src/styles/tokens.css", "node_modules/**", ".next/**"],
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4, tolerant: true },
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "Hash", message: "Hex color." + why },
        { selector: "Function[name=/^(rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|color-mix)$/i]", message: "Color function." + why },
        { selector: "Declaration Identifier[name=/^(red|blue|green|white|black|gray|grey|orange|yellow|purple|pink)$/i]", message: "Named color." + why },
        { selector: "Dimension", message: "Literal measurement." + why },
        { selector: "Declaration[property='z-index'] > Value > Number", message: "Literal z-index." + why },
        { selector: "Atrule[name='theme']", message: "A second @theme block." + why },
        { selector: "Declaration[property=/^--/]", message: "New custom property." + why },
        { selector: "Atrule[name='apply']", message: "@apply outside the token file." + why },
      ],
    },
  },
];
