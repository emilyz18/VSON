import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      util: path.resolve(__dirname, "src/shims/util.ts"),
      "node:util": path.resolve(__dirname, "src/shims/util.ts"),
    },
  },
});
