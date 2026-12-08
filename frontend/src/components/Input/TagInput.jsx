import { MdAdd, MdClose } from "react-icons/md";
import { addTag, MAX_TAG_LENGTH } from "../../utils/helper";

// The text being typed (inputValue) is owned by the parent form, so the form
// can still include it when the user saves without pressing Enter.
const TagInput = ({ id, tags, setTags, inputValue, setInputValue }) => {
  const addNewTag = () => {
    setTags(addTag(tags, inputValue));
    setInputValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewTag();
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div>
      {tags?.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mt-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-sm"
            >
              # {tag}
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                onClick={() => handleRemoveTag(tag)}
                className="touch-target rounded-sm"
              >
                <MdClose aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 mt-3">
        <input
          id={id}
          type="text"
          value={inputValue}
          className="text-sm bg-transparent border px-3 py-2 outline-hidden focus:border-primary"
          placeholder="Add tags"
          aria-label="New tag"
          maxLength={MAX_TAG_LENGTH}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          type="button"
          aria-label="Add tag"
          className="touch-target w-8 h-8 flex items-center justify-center rounded-sm border border-blue-700 dark:border-blue-400 hover:bg-blue-700"
          onClick={addNewTag}
        >
          <MdAdd className="text-2xl text-blue-700 dark:text-blue-400 hover:text-white" />
        </button>
      </div>
    </div>
  );
};

export default TagInput;
