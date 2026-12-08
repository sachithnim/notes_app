import { useEffect, useState } from "react";
import { applyTheme, loadTheme, saveTheme } from "../utils/theme";

// The current theme choice and a setter that saves and applies it.
// In "system" mode it also follows OS changes while the app is open.
const useTheme = () => {
  const [theme, setThemeState] = useState(loadTheme);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system" || !window.matchMedia) return undefined;

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = (value) => {
    saveTheme(value);
    setThemeState(value);
  };

  return [theme, setTheme];
};

export default useTheme;
