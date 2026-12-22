import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: "@page", replacement: here("./vendor/usage-page") },
      { find: "@tracker", replacement: here("./vendor/usage-tracker") },
      { find: "@usage", replacement: here("./vendor/usage") },
      { find: "@", replacement: here("./") },
    ],
  },
  test: { environment: "jsdom" },
});
