import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // "" loads every variable, not only VITE_* ones. API_PROXY_TARGET is only
  // used here, so it is never baked into the app bundle.
  const env = loadEnv(mode, import.meta.dirname, "");

  return {
    plugins: [react(), tailwindcss()],
    // The app calls /api/... on its own origin, like in Docker (nginx) and on
    // Vercel (rewrites). In development Vite forwards it to the API, so the
    // login cookie is first-party everywhere.
    server: {
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "http://localhost:8000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
    // Vitest reads this block. jsdom gives the tests a browser-like DOM.
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.js"],
      // Tests check behaviour, not styles, so skip processing CSS.
      css: false,
      // npm run test:coverage. Only the app's own code counts, not tests,
      // test helpers or the entry file that mounts React.
      coverage: {
        provider: "v8",
        include: ["src/**/*.{js,jsx}"],
        exclude: ["src/**/*.test.{js,jsx}", "src/test/**", "src/main.jsx"],
        reporter: ["text-summary", "json-summary", "lcov"],
        // A few points under today's numbers: new code needs tests to keep them.
        thresholds: { statements: 85, branches: 85, functions: 80, lines: 85 },
      },
    },
  };
});
