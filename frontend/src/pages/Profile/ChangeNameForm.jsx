import { useState } from "react";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import ProfileSection from "./ProfileSection";

const MAX_NAME_LENGTH = 100;

const ChangeNameForm = ({ currentName, onSaved }) => {
  const [name, setName] = useState(currentName);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isUnchanged = name.trim() === currentName;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fullName = name.trim();
    if (!fullName) {
      setError("Please enter your name.");
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      const { data } = await axiosInstance.patch("/me", { fullName });
      onSaved(data.user);
      setName(data.user.fullName);
      setSuccess("Name updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProfileSection id="name-heading" title="Name">
      <form onSubmit={handleSubmit} noValidate>
        <label className="input-label" htmlFor="profile-name">
          FULL NAME
        </label>
        <input
          id="profile-name"
          type="text"
          autoComplete="name"
          maxLength={MAX_NAME_LENGTH}
          className="input-box mt-1"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSuccess("");
          }}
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
          disabled={isSaving || isUnchanged}
        >
          {isSaving ? "Saving..." : "Save name"}
        </button>
      </form>
    </ProfileSection>
  );
};

export default ChangeNameForm;
