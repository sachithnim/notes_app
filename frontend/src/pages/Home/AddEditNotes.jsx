import { useState } from "react";
import { MdClose } from "react-icons/md";
import TagInput from "../../components/Input/TagInput";
import ColorPicker from "../../components/ColorPicker/ColorPicker";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { addTag } from "../../utils/helper";

const AddEditNotes = ({ noteData, type, onClose, onSaved }) => {
  const [title, setTitle] = useState(noteData?.title || "");
  const [content, setContent] = useState(noteData?.content || "");
  const [tags, setTags] = useState(noteData?.tags || []);
  const [color, setColor] = useState(noteData?.color || "default");
  // Text typed in the tag box but not added yet (no Enter or + click).
  const [tagInput, setTagInput] = useState("");
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const isEdit = type === "edit";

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
          content,
          tags: finalTags,
          color,
        });
        onSaved("Note updated successfully");
      } else {
        await axiosInstance.post("/add-note", {
          title,
          content,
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
    if (!content.trim()) {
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
