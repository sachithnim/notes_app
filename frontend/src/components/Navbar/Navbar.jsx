import { useNavigate } from "react-router-dom";
import ProfileInfo from "../Cards/ProfileInfo";
import SearchBar from "../SearchBar/SearchBar";
import { clearToken } from "../../utils/auth";

// The search text lives in Home (the shared parent), so Home can also fill
// the search box, e.g. when a tag on a note card is clicked.
const Navbar = ({
  userInfo,
  searchInput,
  onSearchInputChange,
  onSearchNote,
  handleClearSearch,
}) => {
  const navigate = useNavigate();

  const onLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      onSearchNote(searchInput.trim());
    }
  };

  return (
    <div className="bg-white flex items-center justify-between px-6 py-2 drop-shadow-sm">
      <h2 className="text-xl font-medium text-black py-2">Notes</h2>

      {userInfo && (
        <>
          <SearchBar
            value={searchInput}
            onChange={({ target }) => onSearchInputChange(target.value)}
            handleSearch={handleSearch}
            onClearSearch={handleClearSearch}
          />

          <ProfileInfo userInfo={userInfo} onLogout={onLogout} />
        </>
      )}
    </div>
  );
};

export default Navbar;
