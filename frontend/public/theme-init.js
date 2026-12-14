// Before the page is drawn, so dark mode doesn't flash white. A file, not an
// inline script, so the CSP can allow only 'self'. Mirrors src/utils/theme.js.
(() => {
  let theme = "system";
  try {
    theme = localStorage.getItem("notes.theme") || "system";
  } catch {
    // Storage blocked: follow the system.
  }
  const dark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
})();
