import { useEffect, useRef, useState } from "react";
import {
  MdAdd,
  MdClose,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
} from "react-icons/md";
import { emptyItem } from "../../utils/checklist";

const MAX_ITEMS = 100;
const idOf = (item) => item._id ?? item.key;

// Edits a checklist's items in place: tick, type, reorder, remove, add.
// Keyboard: Enter adds an item below, Backspace in an empty item removes it.
const ChecklistEditor = ({ items, onChange }) => {
  const [newText, setNewText] = useState("");
  // The item to focus once the list has re-rendered (a new item, or the
  // one above a removed item). A ref, so setting it causes no extra render.
  const focusNext = useRef(null);
  const inputs = useRef(new Map());

  useEffect(() => {
    if (focusNext.current === null) return;
    inputs.current.get(focusNext.current)?.focus();
    focusNext.current = null;
  });

  const update = (index, changes) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...changes } : item)),
    );

  const remove = (index) => onChange(items.filter((_, i) => i !== index));

  const move = (index, by) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
  };

  const insertAfter = (index) => {
    if (items.length >= MAX_ITEMS) return;
    const item = emptyItem();
    onChange([...items.slice(0, index + 1), item, ...items.slice(index + 1)]);
    focusNext.current = item.key;
  };

  const handleItemKeyDown = (event, index) => {
    if (event.key === "Enter") {
      event.preventDefault();
      insertAfter(index);
    } else if (
      event.key === "Backspace" &&
      items[index].text === "" &&
      items.length > 1
    ) {
      event.preventDefault();
      remove(index);
      focusNext.current = idOf(items[Math.max(0, index - 1)]);
    }
  };

  const addNew = () => {
    if (!newText.trim() || items.length >= MAX_ITEMS) return;
    onChange([...items, { ...emptyItem(), text: newText.trim() }]);
    setNewText("");
  };

  return (
    <div>
      <ul className="flex flex-col gap-1">
        {items.map((item, index) => {
          const number = index + 1;
          return (
            <li key={idOf(item)} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.done}
                onChange={({ target }) =>
                  update(index, { done: target.checked })
                }
                aria-label={`Item ${number} done`}
                className="w-4 h-4 accent-primary shrink-0"
              />
              <input
                ref={(el) => {
                  if (el) inputs.current.set(idOf(item), el);
                  else inputs.current.delete(idOf(item));
                }}
                type="text"
                value={item.text}
                maxLength={500}
                onChange={({ target }) => update(index, { text: target.value })}
                onKeyDown={(event) => handleItemKeyDown(event, index)}
                aria-label={`Item ${number}`}
                className={`flex-1 min-w-0 text-sm bg-transparent outline-hidden border-b border-transparent focus:border-primary py-1 ${
                  item.done
                    ? "line-through text-slate-400 dark:text-slate-500"
                    : ""
                }`}
              />
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                aria-label={`Move item ${number} up`}
                className="touch-target rounded-sm disabled:opacity-30"
              >
                <MdKeyboardArrowUp className="icon-btn" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === items.length - 1}
                aria-label={`Move item ${number} down`}
                className="touch-target rounded-sm disabled:opacity-30"
              >
                <MdKeyboardArrowDown className="icon-btn" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Remove item ${number}`}
                className="touch-target rounded-sm"
              >
                <MdClose
                  className="icon-btn hover:text-red-500"
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ul>

      {items.length < MAX_ITEMS ? (
        <div className="flex items-center gap-2 mt-2">
          <MdAdd className="text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={newText}
            maxLength={500}
            placeholder="Add an item"
            aria-label="New item"
            onChange={({ target }) => setNewText(target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addNew();
              }
            }}
            onBlur={addNew}
            className="flex-1 text-sm bg-transparent outline-hidden border-b border-transparent focus:border-primary py-1"
          />
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          A checklist can have up to {MAX_ITEMS} items.
        </p>
      )}
    </div>
  );
};

export default ChecklistEditor;
