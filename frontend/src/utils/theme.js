// Theme choice: "system" follows the operating system's light/dark setting.
export const THEMES = ["system", "light", "dark"];
export const THEME_LABELS = { system: "System", light: "Light", dark: "Dark" };
const STORAGE_KEY = "notes.theme";

export const loadTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
};

export const saveTheme = (theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Not being able to remember the choice is fine.
  }
};

export const nextTheme = (theme) =>
  THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

export const systemPrefersDark = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;

export const isDarkTheme = (theme, prefersDark = systemPrefersDark()) =>
  theme === "dark" || (theme === "system" && prefersDark);

// Tailwind's dark: classes apply when <html> has the "dark" class.
// color-scheme makes native parts (scrollbars, <select> menus) match too.
export const applyTheme = (theme) => {
  const dark = isDarkTheme(theme);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
};
