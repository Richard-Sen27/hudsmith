import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/styles.css"],
  format: "esm",
  platform: "neutral",
  target: "es2022",
  tsconfig: "tsconfig.build.json",
  dts: true,
  css: { fileName: "styles.css" },
  // Marks the bundle as client components for Next.js. A directive in the source would be dropped
  // or moved when modules are merged.
  banner: { js: '"use client";' },
  // So the directives in the source files are redundant, and one warning per file hides real ones.
  inputOptions: {
    onLog(level, log, handler) {
      if (log.code !== "MODULE_LEVEL_DIRECTIVE") handler(level, log);
    },
  },
});
