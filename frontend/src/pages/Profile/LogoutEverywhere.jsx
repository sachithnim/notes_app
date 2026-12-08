import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { clearSession } from "../../utils/auth";
import ProfileSection from "./ProfileSection";

const LogoutEverywhere = () => {
  const [error, setError] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const navigate = useNavigate();

  const logoutEverywhere = async () => {
    setError("");
    setIsWorking(true);
    try {
      await axiosInstance.post("/logout-all");
      clearSession();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setIsWorking(false);
    }
  };

  return (
    <ProfileSection
      id="sessions-heading"
      title="Sessions"
      description="Logged in on a computer or phone you no longer use? Log out everywhere, including here."
    >
      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400 text-xs pb-2">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={logoutEverywhere}
        disabled={isWorking}
        className="text-sm px-6 py-2 my-1 rounded-sm border text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
      >
        {isWorking ? "Logging out..." : "Log out on all devices"}
      </button>
    </ProfileSection>
  );
};

export default LogoutEverywhere;
