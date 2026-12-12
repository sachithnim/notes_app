import { useState } from "react";
import { MdClose } from "react-icons/md";
import TagInput from "../../components/Input/TagInput";
import ColorPicker from "../../components/ColorPicker/ColorPicker";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { addTag } from "../../utils/helper";
import ChecklistEditor from "../../components/ChecklistEditor/ChecklistEditor";
import {
  itemsForSaving,
  itemsToText,
  textToItems,
} from "../../utils/checklist";

const NOTE_TYPES = [
  { value: "text", label: "Text" },
  { value: "checklist", label: "Checklist" },
];

const AddEditNotes = ({ noteData, type, onClose, onSaved }) => {
  const [title, setTitle] = useState(noteData?.title || "");
  const [noteType, setNoteType] = useState(noteData?.type || "text");
  const [content, setContent] = useState(noteData?.content || "");
  const [items, setItems] = useState(noteData?.items || []);
  const [tags, setTags] = useState(noteData?.tags || []);
  const [color, setColor] = useState(noteData?.color || "default");
  // Text typed in the tag box but not added yet (no Enter or + click).
  const [tagInput, setTagInput] = useState("");
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const isEdit = type === "edit";
  const isChecklist = noteType === "checklist";

  // The note's body in the API's terms: content, or the checklist's items.
  const body = () =>
    isChecklist
      ? { type: "checklist", items: itemsForSaving(items) }
      : { type: "text", content };

  // Switching keeps what was written: each line becomes an item, and back.
  const changeType = (value) => {
    if (value === noteType) return;
    if (value === "checklist") setItems(textToItems(content));
    else setContent(itemsToText(items));
    setNoteType(value);
  };

  const saveNote = async () => {
    // Keep a tag that was typed but not added yet, instead of dropping it.
    const finalTags = addTag(tags, tagInput);
    setTags(finalTags);
    setTagInput("");

    setIsSaving(true);
    try {
      if (isEdit) {
        await axiosInstance.put(`/edit-note/${noteData._id}`, {
          title,
          ...body(),
          tags: finalTags,
          color,
        });
        onSaved("Note updated successfully");
      } else {
        await axiosInstance.post("/add-note", {
          title,
          ...body(),
          tags: finalTags,
          color,
        });
        onSaved("Note added successfully");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      setError("Please enter the title");
      return;
    }
    if (isChecklist && itemsForSaving(items).length === 0) {
      setError("Please add at least one item");
      return;
    }
    if (!isChecklist && !content.trim()) {
      setError("Please enter the content");
      return;
    }

    setError("");
    saveNote();
  };

  return (
    <div className="relative">
      <button
        className="touch-target w-10 h-10 rounded-full flex items-center justify-center absolute -top-3 -right-3 hover:bg-slate-50 dark:hover:bg-slate-800"
        onClick={onClose}
        aria-label="Close"
      >
        <MdClose
          className="text-xl text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
      </button>

      <div className="flex flex-col gap-2">
        <label className="input-label" htmlFor="note-title">
          TITLE
        </label>
        <input
          id="note-title"
          type="text"
          className="text-2xl text-slate-950 dark:text-slate-100 bg-transparent outline-hidden border-b-2 border-transparent focus:border-primary"
          placeholder="Enter note title"
          value={title}
          maxLength={200}
          onChange={({ target }) => setTitle(target.value)}
        />
      </div>

      <div
        role="group"
        aria-label="Note type"
        className="inline-flex rounded-sm border bg-white dark:bg-slate-900 p-0.5 mt-4"
      >
        {NOTE_TYPES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={noteType === option.value}
            onClick={() => changeType(option.value)}
            className={`touch-target text-xs px-3 py-1 rounded-sm ${
              noteType === option.value
                ? "bg-primary text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isChecklist ? (
        <div className="flex flex-col gap-2 mt-4">
          <p className="input-label" id="note-items-label">
            ITEMS
          </p>
          <div aria-labelledby="note-items-label" role="group">
            <ChecklistEditor items={items} onChange={setItems} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 mt-4">
          <label className="input-label" htmlFor="note-content">
            CONTENT
          </label>
          <textarea
            id="note-content"
            className="text-sm text-slate-950 dark:text-slate-100 outline-hidden bg-slate-50 dark:bg-slate-800 p-2 rounded-sm border border-transparent focus:border-primary"
            placeholder="Enter note content"
            rows={10}
            value={content}
            onChange={({ target }) => setContent(target.value)}
          />
        </div>
      )}

      <div className="mt-3">
        <label className="input-label" htmlFor="note-tags">
          TAGS
        </label>
        <TagInput
          id="note-tags"
          tags={tags}
          setTags={setTags}
          inputValue={tagInput}
          setInputValue={setTagInput}
        />
      </div>

      <div className="mt-4">
        <ColorPicker value={color} onChange={setColor} />
      </div>

      {/* role="alert" makes screen readers read the error out as it appears. */}
      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400 text-xs pt-4">
          {error}
        </p>
      )}

      <button
        className="btn-primary font-medium mt-5 p-3 disabled:opacity-60"
        onClick={handleSubmit}
        disabled={isSaving}
      >
        {isEdit ? "UPDATE" : "ADD"}
      </button>
    </div>
  );
};

export default AddEditNotes;
