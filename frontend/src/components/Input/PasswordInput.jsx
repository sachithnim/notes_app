import { useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

// autoComplete tells password managers what the field is:
// "current-password" (log in) or "new-password" (sign up, change password).
const PasswordInput = ({
  value,
  onChange,
  placeholder,
  maxLength,
  autoComplete,
}) => {
  const [isShowPassword, setIsShowPassword] = useState(false);

  return (
    <div className="flex items-center bg-transparent border-[1.5px] px-5 rounded-sm mb-3 focus-within:border-primary">
      <input
        value={value}
        onChange={onChange}
        type={isShowPassword ? "text" : "password"}
        placeholder={placeholder || "Password"}
        aria-label={placeholder || "Password"}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className="w-full text-sm bg-transparent py-3 mr-3 rounded-sm outline-hidden"
      />

      {/* A real button: reachable with Tab, pressed with Enter/Space, and
          announced by screen readers as a toggle (aria-pressed). */}
      <button
        type="button"
        onClick={() => setIsShowPassword((shown) => !shown)}
        aria-label="Show password"
        aria-pressed={isShowPassword}
        className="rounded-sm"
      >
        {isShowPassword ? (
          <FaRegEye size={22} className="text-primary" aria-hidden="true" />
        ) : (
          <FaRegEyeSlash
            size={22}
            className="text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
};

export default PasswordInput;
