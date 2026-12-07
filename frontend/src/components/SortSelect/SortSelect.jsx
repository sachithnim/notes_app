import { SORT_OPTIONS } from "../../utils/sort";

// A native <select>: keyboard, screen reader and mobile support come for free.
const SortSelect = ({ value, onChange }) => (
  <label className="flex items-center gap-2 text-xs text-slate-600">
    Sort
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-xs bg-white border rounded-sm px-2 py-1.5 text-slate-800 cursor-pointer focus:outline-2 focus:outline-primary"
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
