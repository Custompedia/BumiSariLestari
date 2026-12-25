import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: {
      "@cms": fileURLToPath(new URL("./cms", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // the package throws outside a React Server build; Next.js itself still enforces it
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    } },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
