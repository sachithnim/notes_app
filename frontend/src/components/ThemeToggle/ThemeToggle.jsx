import { MdBrightnessAuto, MdDarkMode, MdLightMode } from "react-icons/md";
import useTheme from "../../hooks/useTheme";
import { nextTheme, THEME_LABELS } from "../../utils/theme";

const ICONS = {
  system: MdBrightnessAuto,
  light: MdLightMode,
  dark: MdDarkMode,
};

const ThemeToggle = () => {
  const [theme, setTheme] = useTheme();
  const Icon = ICONS[theme];
  const next = nextTheme(theme);

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${THEME_LABELS[theme]}. Switch to ${THEME_LABELS[next]}`}
      title={`Theme: ${THEME_LABELS[theme]}`}
      className="touch-target w-9 h-9 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
    >
      <Icon className="text-xl" aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
