import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PasswordInput from "../../components/Input/PasswordInput";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { clearSession } from "../../utils/auth";
import ProfileSection from "./ProfileSection";

// Two steps on purpose: type the password, then confirm in a dialog.
const DeleteAccount = () => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setError("");
    setIsConfirming(true);
  };

  const deleteAccount = async () => {
    setIsDeleting(true);
    try {
      // axios sends a DELETE body through the `data` option.
      await axiosInstance.delete("/me", { data: { password } });
      clearSession(); // the server already cleared the cookie
      navigate("/login", { replace: true });
    } catch (err) {
      setIsConfirming(false);
      setIsDeleting(false);
      setError(getErrorMessage(err));
    }
  };

  return (
    <ProfileSection
      id="delete-heading"
      title="Delete account"
      description="Deletes your account and all your notes. This can't be undone."
      danger
    >
      <form onSubmit={handleSubmit} noValidate>
        <PasswordInput
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password to confirm"
          autoComplete="current-password"
        />

        {error && (
          <p
            role="alert"
            className="text-red-600 dark:text-red-400 text-xs pb-2"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="text-sm font-medium px-6 py-2 my-1 rounded-sm bg-red-600 text-white hover:bg-red-700"
        >
          Delete account
        </button>
      </form>

      <ConfirmDialog
        isOpen={isConfirming}
        title="Delete your account?"
        message="Your account and all your notes will be deleted. This can't be undone."
        confirmLabel={isDeleting ? "Deleting..." : "Delete account"}
        isBusy={isDeleting}
        onConfirm={deleteAccount}
        onCancel={() => setIsConfirming(false)}
      />
    </ProfileSection>
  );
};

export default DeleteAccount;
