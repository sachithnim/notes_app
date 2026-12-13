import { checklistProgress, sortForDisplay } from "../../utils/checklist";

// A checklist to read and tick: unticked items first, ticked ones after.
// `limit` shows only the first few (on a card) with "+N more".
// Clicks don't reach the card underneath, so ticking doesn't open the note.
// Without onToggle the list is read-only (e.g. a note in Trash).
const ChecklistItems = ({ items, onToggle, limit, size = "sm" }) => {
  const sorted = sortForDisplay(items);
  const shown = limit ? sorted.slice(0, limit) : sorted;
  const hidden = sorted.length - shown.length;
  const { done, total } = checklistProgress(items);
  const text = size === "xs" ? "text-xs" : "text-sm";

  return (
    <div onClick={(event) => event.stopPropagation()}>
      <ul className="flex flex-col gap-1">
        {shown.map((item) => (
          <li key={item._id}>
            <label
              className={`flex items-start gap-2 ${onToggle ? "cursor-pointer" : ""} ${text}`}
            >
              <input
                type="checkbox"
                checked={item.done}
                disabled={!onToggle}
                onChange={() => onToggle(item)}
                className="mt-0.5 w-4 h-4 accent-primary shrink-0"
              />
              <span
                className={`break-words min-w-0 ${
                  item.done
                    ? "line-through text-slate-400 dark:text-slate-500"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {item.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {done}/{total} done
        {hidden > 0 && ` · +${hidden} more`}
      </p>
    </div>
  );
};

export default ChecklistItems;
