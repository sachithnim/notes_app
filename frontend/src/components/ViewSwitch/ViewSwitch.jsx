const VIEWS = [
  { value: "notes", label: "Notes" },
  { value: "archive", label: "Archive" },
  { value: "trash", label: "Trash" },
];

// Toggle buttons, one per list; aria-pressed tells screen readers which one is active.
const ViewSwitch = ({ value, onChange }) => (
  <div
    role="group"
    aria-label="Show"
    className="inline-flex rounded-sm border bg-white dark:bg-slate-900 p-0.5"
  >
    {VIEWS.map((view) => (
      <button
        key={view.value}
        type="button"
        aria-pressed={value === view.value}
        onClick={() => onChange(view.value)}
        className={`touch-target text-xs px-3 py-1 rounded-sm ${
          value === view.value
            ? "bg-primary text-white"
            : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
        }`}
      >
        {view.label}
      </button>
    ))}
  </div>
);

export default ViewSwitch;
