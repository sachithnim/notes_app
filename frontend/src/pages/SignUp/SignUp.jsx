import { useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import PasswordInput from "../../components/Input/PasswordInput";
import { Link, useNavigate } from "react-router-dom";
import { MAX_EMAIL_LENGTH, validateEmail } from "../../utils/helper";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { markLoggedIn } from "../../utils/auth";

const SignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();

    // A name of only spaces is no name. (Email fields need no trim: the
    // browser already strips spaces from a type="email" value.)
    const fullName = name.trim();

    if (!fullName) {
      setError("Please enter your name.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");

    setIsSubmitting(true);
    try {
      // The server sets the login cookie for the new account.
      await axiosInstance.post("/create-account", {
        fullName,
        email,
        password,
      });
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
      <title>Sign up · Notes</title>
      <Navbar />

      <div className="flex items-center justify-center mt-12 sm:mt-28 px-4">
        <div className="w-full max-w-96 border rounded-sm bg-white dark:bg-slate-900 px-5 sm:px-7 py-10">
          <form onSubmit={handleSignUp}>
            <h4 className="text-2xl mb-7">Sign Up</h4>

            <input
              type="text"
              placeholder="Name"
              aria-label="Name"
              autoComplete="name"
              maxLength={100}
              className="input-box"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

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
              autoComplete="new-password"
              maxLength={72}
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
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
            <p className="text-sm text-center mt-4">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary underline">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default SignUp;
