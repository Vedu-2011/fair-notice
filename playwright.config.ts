import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/ui",
  testMatch: "**/*.spec.ts",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3030" },
  reporter: "list",
});
