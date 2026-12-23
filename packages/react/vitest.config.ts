import { defineConfig } from "vitest/config";

// Test against core's source, so tests need no prior build.
const conditions = ["@hudsmith/source"];

export default defineConfig({
  resolve: { conditions },
  ssr: { resolve: { conditions } },
  // Server-render tests opt out per file with `// @vitest-environment node`.
  test: { environment: "happy-dom", setupFiles: "./vitest.setup.ts" },
});
