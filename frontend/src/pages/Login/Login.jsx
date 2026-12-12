import { useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../../components/Input/PasswordInput";
import { MAX_EMAIL_LENGTH, validateEmail } from "../../utils/helper";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { markLoggedIn } from "../../utils/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    setError("");

    setIsSubmitting(true);
    try {
      // The server sets the login cookie; the app only remembers that it did.
      await axiosInstance.post("/login", { email, password });
      markLoggedIn();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <title>Log in · Notes</title>
      <Navbar />

      <div className="flex items-center justify-center mt-12 sm:mt-28 px-4">
        <div className="w-full max-w-96 border rounded-sm bg-white dark:bg-slate-900 px-5 sm:px-7 py-10">
          <form onSubmit={handleLogin}>
            <h4 className="text-2xl mb-7">Login</h4>

            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              maxLength={MAX_EMAIL_LENGTH}
              className="input-box"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <PasswordInput
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p
                role="alert"
                className="text-red-600 dark:text-red-400 text-xs pb-1"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary disabled:opacity-60"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
            <p className="text-sm text-center mt-4">
              Don’t have an account?{" "}
              <Link to="/signup" className="font-medium text-primary underline">
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;
