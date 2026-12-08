import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    fileParallelism: false,
    maxWorkers: 1,
    env: {
      DATABASE_URL: "file:./test.db?connection_limit=1",
      AUTH_SECRET: "test-secret-equ-rental-cs3151-group8-32chars",
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
