import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // L'interface est en français : l'apostrophe « ' » est omniprésente dans
      // le texte JSX. On la retire de la liste interdite (on garde « > », « " »
      // et « } » qui signalent des erreurs de structure réelles).
      "react/no-unescaped-entities": ["error", { forbid: [">", '"', "}"] }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
