import { SORT_OPTIONS } from "../../utils/sort";

// A native <select>: keyboard, screen reader and mobile support come for free.
const SortSelect = ({ value, onChange }) => (
  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
    Sort
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="pointer-coarse:min-h-11 text-xs bg-white dark:bg-slate-900 border rounded-sm px-2 py-1.5 text-slate-800 dark:text-slate-200 cursor-pointer focus:outline-2 focus:outline-primary"
    >
      {SORT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

export default SortSelect;
