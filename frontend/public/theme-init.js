// Apply the saved theme before the page is drawn, so dark mode doesn't
// flash white first. Mirrors src/utils/theme.js.
// A file rather than an inline <script>, so the Content-Security-Policy can
// allow only scripts from this site ("script-src 'self'").
(() => {
  let theme = "system";
  try {
    theme = localStorage.getItem("notes.theme") || "system";
  } catch {
    // storage blocked: follow the system
  }
  const dark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
})();
