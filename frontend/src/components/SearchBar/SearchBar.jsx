import { FaMagnifyingGlass } from "react-icons/fa6";
import { IoMdClose } from "react-icons/io";

// `ref` is a plain prop in React 19 (no forwardRef needed); Home uses it to
// focus the box with the "/" shortcut.
const SearchBar = ({ ref, value, onChange, handleSearch, onClearSearch }) => {
  return (
    <div className="w-full sm:w-80 flex items-center px-4 bg-slate-100 dark:bg-slate-800 rounded-md focus-within:ring-2 focus-within:ring-primary/40">
      <input
        ref={ref}
        type="text"
        placeholder="Search notes  (press /)"
        className="w-full text-xs bg-transparent py-[11px] outline-hidden"
        value={value}
        onChange={onChange}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSearch();
          if (e.key === "Escape") onClearSearch();
        }}
        aria-label="Search notes"
      />

      {value && (
        <button
          type="button"
          onClick={onClearSearch}
          aria-label="Clear search"
          className="touch-target mr-3 rounded-sm text-slate-500 dark:text-slate-400 hover:text-black dark:hover:text-white"
        >
          <IoMdClose className="text-xl" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={handleSearch}
        aria-label="Search"
        className="touch-target rounded-sm text-slate-500 dark:text-slate-400 hover:text-black dark:hover:text-white"
      >
        <FaMagnifyingGlass aria-hidden="true" />
      </button>
    </div>
  );
};

export default SearchBar;
