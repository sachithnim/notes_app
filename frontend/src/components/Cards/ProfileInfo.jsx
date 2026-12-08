import { getInitials } from "../../utils/helper";

const ProfileInfo = ({ userInfo, onLogout }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 flex items-center justify-center rounded-full text-slate-950 dark:text-slate-100 font-medium bg-slate-100 dark:bg-slate-800">
        {getInitials(userInfo.fullName)}
      </div>
      <div>
        <p className="hidden sm:block text-sm font-medium max-w-40 truncate">
          {userInfo.fullName}
        </p>
        <button
          className="touch-target pointer-coarse:justify-start text-sm text-slate-700 dark:text-slate-300 underline"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default ProfileInfo;
