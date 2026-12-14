import { Link, useNavigate } from "react-router-dom";
import ProfileInfo from "../Cards/ProfileInfo";
import SearchBar from "../SearchBar/SearchBar";
import { MdKeyboard } from "react-icons/md";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { clearSession } from "../../utils/auth";
import axiosInstance from "../../utils/axiosInstance";

// The search text lives in Home, so clicking a tag can fill the search box.
const Navbar = ({
  userInfo,
  searchInput,
  onSearchInputChange,
  onSearchNote,
  handleClearSearch,
  searchInputRef,
  onShowShortcuts,
}) => {
  const navigate = useNavigate();

  // Only the server can remove the httpOnly cookie; log out locally even if this fails.
  const onLogout = async () => {
    try {
      await axiosInstance.post("/logout");
    } catch {
      // Ignored: the cookie expires on its own.
    }
    clearSession();
    navigate("/login", { replace: true });
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      onSearchNote(searchInput.trim());
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-2 drop-shadow-sm">
      {/* Logged out, /dashboard sends you on to the login page. */}
      <h2 className="text-xl font-medium text-black dark:text-slate-100 py-2">
        <Link to="/dashboard" className="hover:text-primary">
          Notes
        </Link>
      </h2>

      {/* Only pages that search (the dashboard) pass onSearchNote.
          On phones the search box drops to its own full-width row (order-last). */}
      {userInfo && onSearchNote && (
        <div className="order-last w-full sm:order-none sm:w-auto">
          <SearchBar
            ref={searchInputRef}
            value={searchInput}
            onChange={({ target }) => onSearchInputChange(target.value)}
            handleSearch={handleSearch}
            onClearSearch={handleClearSearch}
          />
        </div>
      )}

      {/* The theme toggle is on every page, also before logging in. */}
      <div className="flex items-center gap-3">
        {onShowShortcuts && (
          <button
            type="button"
            onClick={onShowShortcuts}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="w-9 h-9 hidden sm:flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
          >
            <MdKeyboard className="text-xl" aria-hidden="true" />
          </button>
        )}
        <ThemeToggle />
        {userInfo && <ProfileInfo userInfo={userInfo} onLogout={onLogout} />}
      </div>
    </div>
  );
};

export default Navbar;
