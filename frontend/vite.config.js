import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // "" loads non-VITE_ variables too; API_PROXY_TARGET never reaches the bundle.
  const env = loadEnv(mode, import.meta.dirname, "");

  return {
    plugins: [react(), tailwindcss()],
    // /api on the app's own origin everywhere, so the login cookie is first-party.
    server: {
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "http://localhost:8000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.js"],
      css: false,
      coverage: {
        provider: "v8",
        include: ["src/**/*.{js,jsx}"],
        exclude: ["src/**/*.test.{js,jsx}", "src/test/**", "src/main.jsx"],
        reporter: ["text-summary", "json-summary", "lcov"],
        // A few points under today's numbers, so new code needs tests.
        thresholds: { statements: 85, branches: 85, functions: 80, lines: 85 },
      },
    },
  };
});
