import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // The dev server reads workspace packages from source; builds go through their real exports.
  resolve:
    command === "serve"
      ? { conditions: ["@hudsmith/source", ...defaultClientConditions] }
      : undefined,
  server: { host: "127.0.0.1", port: 5180 },
}));
