import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Vitest reads this block. jsdom gives the tests a browser-like DOM.
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    // Tests check behaviour, not styles, so skip processing CSS.
    css: false,
  },
});
