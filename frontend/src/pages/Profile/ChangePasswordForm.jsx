import { useState } from "react";
import PasswordInput from "../../components/Input/PasswordInput";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import ProfileSection from "./ProfileSection";

// Same limits as the backend (bcrypt only uses the first 72 bytes).
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

const ChangePasswordForm = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Checked here first, so the common mistakes don't need a round trip.
  const validate = () => {
    if (!currentPassword) return "Please enter your current password.";
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (newPassword !== confirmPassword) {
      return "The new passwords don't match.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const problem = validate();
    setError(problem);
    setSuccess("");
    if (problem) return;

    setIsSaving(true);
    try {
      await axiosInstance.put("/me/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password changed. Your other devices have been logged out.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProfileSection
      id="password-heading"
      title="Password"
      description={`At least ${MIN_PASSWORD_LENGTH} characters.`}
    >
      <form onSubmit={handleSubmit} noValidate>
        <PasswordInput
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Current password"
          autoComplete="current-password"
        />
        <PasswordInput
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
          autoComplete="new-password"
          maxLength={MAX_PASSWORD_LENGTH}
        />
        <PasswordInput
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          autoComplete="new-password"
          maxLength={MAX_PASSWORD_LENGTH}
        />

        {error && (
          <p
            role="alert"
            className="text-red-600 dark:text-red-400 text-xs pb-2"
          >
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="text-green-700 dark:text-green-400 text-xs pb-2"
          >
            {success}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary sm:w-auto px-6 disabled:opacity-60"
          disabled={isSaving}
        >
          {isSaving ? "Changing..." : "Change password"}
        </button>
      </form>
    </ProfileSection>
  );
};

export default ChangePasswordForm;
