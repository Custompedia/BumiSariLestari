import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    ".next-prod/**",
    ".open-next/**",
    ".wrangler/**",
    "output/**",
    "design/**",
    "docs/**",
    ".tmp-fonts/**",
    "next-env.d.ts",
  ]),
]);
